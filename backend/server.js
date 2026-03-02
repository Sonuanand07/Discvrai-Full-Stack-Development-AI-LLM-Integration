require('dotenv').config();
const express = require('express');
const cors = require('cors');
const https = require('https');
const fs = require('fs');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Load products from JSON file
const productsPath = path.join(__dirname, 'data', 'products.json');
let products = [];

try {
  const data = fs.readFileSync(productsPath, 'utf-8');
  products = JSON.parse(data);
  console.log(`Loaded ${products.length} products from data file`);
} catch (error) {
  console.error('Error loading products:', error.message);
  process.exit(1);
}

// ===== ENDPOINTS =====

// GET /api/products - Return all products or filtered by category
app.get('/api/products', (req, res) => {
  try {
    const { category } = req.query;
    
    let filteredProducts = products;
    if (category) {
      filteredProducts = products.filter(p => 
        p.category.toLowerCase() === category.toLowerCase()
      );
    }
    
    res.json({
      success: true,
      data: filteredProducts,
      count: filteredProducts.length
    });
  } catch (error) {
    console.error('Error in GET /api/products:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch products'
    });
  }
});

// POST /api/ask - Process natural language query using LLM
app.post('/api/ask', async (req, res) => {
  try {
    const { query } = req.body;

    // Validate input
    if (!query || typeof query !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Query field is required and must be a string'
      });
    }

    // Check if OpenAI API key is configured
    const openaiApiKey = process.env.OPENAI_API_KEY;
    if (!openaiApiKey) {
      return res.status(502).json({
        success: false,
        error: 'LLM service not configured properly. Please set OPENAI_API_KEY environment variable.'
      });
    }

    // Build product context for the LLM
    const productContext = products.map(p => 
      `ID: ${p.id}, Name: ${p.name}, Category: ${p.category}, Price: $${p.price}, Tags: ${p.tags.join(', ')}`
    ).join('\n');

    // Create the prompt for the LLM
    const prompt = `You are a product discovery assistant. Use the following product catalog to answer the user's query.

Product Catalog:
${productContext}

User Query: "${query}"

Based on the user's query, respond with JSON in this exact format:
{
  "productIds": ["P001", "P002"],
  "summary": "Brief explanation of why these products match the query",
  "reasoning": "More detailed reasoning"
}

Only include product IDs that actually exist in the catalog. If no products match, return empty productIds array with an explanation in summary.
IMPORTANT: Return ONLY valid JSON, no other text.`;

    // Call OpenAI API using native https module
    const payload = JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    const options = {
      hostname: 'api.openai.com',
      path: '/v1/chat/completions',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };

    // Promise wrapper for https request
    const llmResponse = await new Promise((resolve, reject) => {
      const req = https.request(options, (res) => {
        let data = '';
        
        res.on('data', chunk => data += chunk);
        
        res.on('end', () => {
          if (res.statusCode === 401) {
            reject(new Error('Invalid OpenAI API key'));
          } else if (res.statusCode === 429) {
            reject(new Error('Rate limited'));
          } else if (res.statusCode !== 200) {
            reject(new Error(`OpenAI API error: ${res.statusCode}`));
          } else {
            try {
              resolve(JSON.parse(data));
            } catch (e) {
              reject(new Error('Invalid JSON response from OpenAI'));
            }
          }
        });
      });

      req.on('error', (e) => {
        if (e.code === 'ECONNABORTED' || e.code === 'ETIMEDOUT') {
          reject(new Error('Request timeout'));
        } else {
          reject(e);
        }
      });

      req.write(payload);
      req.end();
    });

    const responseText = llmResponse.choices[0].message.content.trim();

    // Parse LLM response
    let parsedResponse;
    try {
      // Try to extract JSON from the response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedResponse = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in LLM response');
      }
    } catch (parseError) {
      console.error('Error parsing LLM response:', parseError.message);
      return res.status(502).json({
        success: false,
        error: 'Failed to parse LLM response',
        rawResponse: responseText
      });
    }

    // Fetch the actual product objects based on IDs returned by LLM
    const matchedProducts = parsedResponse.productIds
      .map(id => products.find(p => p.id === id))
      .filter(Boolean); // Remove undefined entries

    res.json({
      success: true,
      query: query,
      productIds: parsedResponse.productIds,
      products: matchedProducts,
      summary: parsedResponse.summary,
      reasoning: parsedResponse.reasoning
    });

  } catch (error) {
    console.error('Error in POST /api/ask:', error.message);

    // Handle specific error types
    if (error.message.includes('Invalid OpenAI API key')) {
      return res.status(502).json({
        success: false,
        error: 'Invalid OpenAI API key. Please check your OPENAI_API_KEY environment variable.'
      });
    }

    if (error.message.includes('Rate limited')) {
      return res.status(503).json({
        success: false,
        error: 'LLM service rate limited. Please try again in a moment.'
      });
    }

    if (error.message.includes('timeout')) {
      return res.status(504).json({
        success: false,
        error: 'LLM service request timed out. Please try again.'
      });
    }

    // Generic error
    res.status(502).json({
      success: false,
      error: 'Failed to process query with LLM service',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok',
    timestamp: new Date().toISOString(),
    productsLoaded: products.length
  });
});

// ===== ERROR HANDLING =====
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// ===== START SERVER =====
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n✅ Product Discovery Backend API running on http://localhost:${PORT}`);
  console.log(`\n📚 API Endpoints:`);
  console.log(`  GET  http://localhost:${PORT}/api/products`);
  console.log(`  POST http://localhost:${PORT}/api/ask`);
  console.log(`  GET  http://localhost:${PORT}/health\n`);
});
