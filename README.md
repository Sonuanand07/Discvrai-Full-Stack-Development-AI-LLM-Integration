# 🛍️ Product Discovery with AI Assist

A full-stack web application that lets users discover products using natural language queries powered by AI/LLM integration (OpenAI API).

## 🎯 Overview

This project demonstrates a complete product discovery system with:
- **Backend API** (Node.js/Express) with product catalog and LLM-powered search
- **Frontend UI** (React) with beautiful, responsive interface
- **AI Integration** using OpenAI's GPT model for natural language product search
- **Structured Output** parsing from LLM responses

### Key Features
- Browse product catalog with filtering
- Natural language product search ("Show me gaming laptops")
- AI-generated summaries and reasoning for search results
- Responsive design for all devices
- Error handling for API failures
- No hardcoded secrets (environment variables)

---

## 📋 Prerequisites

Before you start, ensure you have installed:

1. **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
2. **npm** (comes with Node.js) or **yarn**
3. **Git** - [Download](https://git-scm.com/)
4. **OpenAI API Key** - [Get one here](https://platform.openai.com/account/api-keys)
5. **Code Editor** (VS Code recommended) - [Download](https://code.visualstudio.com/)

### Check Installation
```bash
node --version
npm --version
git --version
```

---

## 🚀 Quick Start (5 minutes)

### 1. Get Your OpenAI API Key

1. Go to [OpenAI API Keys](https://platform.openai.com/account/api-keys)
2. Sign up or log in to your OpenAI account
3. Click "+ Create new secret key"
4. Copy the key (you won't be able to see it again!)

### 2. Configure Backend

Navigate to backend directory and set your OpenAI API key:

```bash
cd backend

# On Windows (Command Prompt)
setx OPENAI_API_KEY "sk-proj-your-actual-api-key-here"

# On Windows (PowerShell)
$env:OPENAI_API_KEY = "sk-proj-your-actual-api-key-here"

# On macOS/Linux
export OPENAI_API_KEY="sk-proj-your-actual-api-key-here"
```

Or edit the `.env` file directly:
```
OPENAI_API_KEY=sk-proj-your-actual-api-key-here
PORT=5000
NODE_ENV=development
```

### 3. Install and Run Backend

```bash
# From backend directory
npm install
npm start
```

Expected output:
```
✅ Product Discovery Backend API running on http://localhost:5000

📚 API Endpoints:
  GET  http://localhost:5000/api/products
  POST http://localhost:5000/api/ask
  GET  http://localhost:5000/health
```

### 4. Install and Run Frontend (in new terminal)

```bash
cd frontend
npm install
npm start
```

The app will open at http://localhost:3000

---

## 📚 Project Structure

```
Product Discovery/
├── backend/
│   ├── data/
│   │   └── products.json      # Product catalog (8 sample products)
│   ├── server.js              # Express server with LLM integration
│   ├── package.json           # Backend dependencies
│   ├── .env                   # Configuration (OPENAI_API_KEY)
│   └── .env.example           # Example env file
├── frontend/
│   ├── public/
│   │   └── index.html         # HTML entry point
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProductList.js # Product display component
│   │   │   └── AskQuery.js    # Search/query input component
│   │   ├── styles/
│   │   │   ├── ProductList.css
│   │   │   └── AskQuery.css
│   │   ├── App.js             # Main app component
│   │   ├── App.css            # App styles
│   │   ├── index.js           # React entry point
│   │   ├── index.css          # Global styles
│   │   └── .env               # Frontend config
│   └── package.json           # Frontend dependencies
└── README.md                  # This file
```

---

## 🔌 API Endpoints

### GET /api/products
Fetch all products or filter by category.

**Query Parameters:**
- `category` (optional): Filter by category (e.g., "Electronics", "Audio")

**Example:**
```bash
# Get all products
curl http://localhost:5000/api/products

# Filter by category
curl http://localhost:5000/api/products?category=Electronics
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "P001",
      "name": "Gaming Laptop",
      "category": "Electronics",
      "price": 1299.99,
      "description": "High-performance laptop...",
      "tags": ["gaming", "laptop", "powerful"]
    }
  ],
  "count": 1
}
```

### POST /api/ask
Process natural language query and return matching products using LLM.

**Request Body:**
```json
{
  "query": "Show me budget laptops"
}
```

**Example:**
```bash
curl -X POST http://localhost:5000/api/ask \
  -H "Content-Type: application/json" \
  -d '{"query": "What laptop should I get for gaming?"}'
```

**Response:**
```json
{
  "success": true,
  "query": "What laptop should I get for gaming?",
  "productIds": ["P001", "P005"],
  "products": [
    {
      "id": "P001",
      "name": "Gaming Laptop",
      "category": "Electronics",
      "price": 1299.99,
      "description": "High-performance laptop with RTX 4080...",
      "tags": ["gaming", "laptop", "powerful", "RTX"]
    }
  ],
  "summary": "The Gaming Laptop is perfect for gaming with its high-end GPU and powerful processor.",
  "reasoning": "The user is looking for gaming equipment, and this laptop has RTX 4080 which is ideal for gaming."
}
```

### Response Codes
- `200 OK`: Successful request
- `400 Bad Request`: Invalid input (missing query field)
- `502 Bad Gateway`: LLM API error (check OPENAI_API_KEY or API status)
- `503 Service Unavailable`: Rate limited by LLM API
- `504 Gateway Timeout`: LLM API request timeout

---

## 🧠 How LLM Integration Works

### Backend Flow

1. **User submits query** → "Show me budget laptops"
2. **Backend receives POST /api/ask** with query text
3. **Product context is built** - All products send to LLM as context
4. **LLM prompt is constructed** with:
   - User query
   - Full product catalog (IDs, names, categories, prices, tags)
   - Instruction to return JSON with productIds and summary
5. **OpenAI API is called** (gpt-3.5-turbo model)
6. **LLM response is parsed** - Extract JSON from response
7. **Products are fetched** by IDs returned from LLM
8. **Result is sent to frontend**

### Prompt Template

```
You are a product discovery assistant. Use the following product catalog to answer the user's query.

Product Catalog:
[List of all products with ID, Name, Category, Price, Tags]

User Query: "[User's input]"

Based on the user's query, respond with JSON in this exact format:
{
  "productIds": ["P001", "P002"],
  "summary": "Brief explanation of why these products match the query",
  "reasoning": "More detailed reasoning"
}
```

### Error Handling

The backend gracefully handles:
- Invalid/missing OpenAI API key → 502 with helpful message
- API rate limiting → 503 status code
- Request timeouts → 504 status code
- Invalid JSON responses → 502 with error details
- Network failures → 502 with safe error message

---

## 🎨 Frontend Features

### Components

**ProductList Component**
- Displays products in responsive card grid
- Shows product name, description, price, category, tags
- Loading spinner during data fetch
- Error messages for failed requests
- Empty state when no products found

**AskQuery Component**
- Text input for natural language queries
- Submit button with loading state
- Example query suggestions (click to fill input)
- Clear, intuitive interface

**App Component**
- Manages application state (products, loading, error)
- Fetches initial product catalog on mount
- Handles natural language queries via LLM
- Displays AI summary and reasoning
- Reset button to return to full catalog

### Features Demonstrated

✅ **React Hooks**
- `useState` for state management
- `useEffect` for side effects and data fetching

✅ **Component Architecture**
- Reusable ProductCard component
- Props-based data flow
- Separation of concerns

✅ **Error Handling**
- Fetch error messages
- User-friendly error display
- Loading states

✅ **Responsive Design**
- Mobile-first approach
- Gradient background
- Glassmorphism UI effects
- Smooth animations

---

## 🔒 Security Best Practices

### ✅ What This Project Does Right

1. **No hardcoded secrets** - API keys in `.env` file (git-ignored)
2. **Environment variables** - Configuration from process.env
3. **Safe error messages** - Don't expose internal errors to users
4. **Input validation** - Check query format on backend
5. **CORS configured** - Only allow requests from frontend URL

### 🛡️ Production Considerations

Before deploying to production:

1. **Use a backend-only API gateway** - Never expose API key to frontend
2. **Implement request validation** - Sanitize all user input
3. **Add rate limiting** - Prevent abuse of LLM API
4. **Cache responses** - Reduce API calls for common queries
5. **Use HTTPS only** - Encrypt all API communication
6. **Implement authentication** - Restrict API access
7. **Monitor costs** - Track OpenAI API usage
8. **Add logging** - Log all API calls for debugging

---

## 🧪 Testing the Application

### Using the Frontend UI

1. Navigate to http://localhost:3000
2. Browse products in the initial catalog
3. Try example queries by clicking the chips:
   - "Show me budget-friendly electronics"
   - "What laptop is best for gaming?"
   - "I need a portable gadget"
4. Type your own natural language query

### Using Postman/cURL

**Test Products Endpoint:**
```bash
curl http://localhost:5000/api/products
```

**Test Ask Endpoint:**
```bash
curl -X POST http://localhost:5000/api/ask \
  -H "Content-Type: application/json" \
  -d '{"query": "I need a smartphone under $300"}'
```

### Health Check
```bash
curl http://localhost:5000/health
```

---

## Example Queries to Try

- "Show me budget electronics"
- "What's good for gaming?"
- "I need something portable"
- "Show me professional photography equipment"
- "What's the cheapest product?"
- "I want wireless earbuds under $100"
- "Best laptop for work and gaming"
- "Show me wearable devices"

---

## ⚠️ Troubleshooting

### Frontend can't connect to backend
```
Error: "Unable to load products. Make sure the backend is running..."
```
**Solution:**
- Check backend is running: `npm start` in backend folder
- Verify API URL in frontend `.env`: `REACT_APP_API_URL=http://localhost:5000`
- Check backend is on port 5000

### Invalid API Key Error
```
Error: "Invalid OpenAI API key..."
```
**Solution:**
- Verify your key from [OpenAI API Keys](https://platform.openai.com/account/api-keys)
- Ensure key starts with "sk-proj-"
- Update `.env` file: `OPENAI_API_KEY=your_actual_key`
- Restart backend server after changing `.env`

### Rate Limited / Timeout Error
```
Error: "LLM service rate limited..."
```
**Solution:**
- Wait a moment and try again
- Upgrade to paid OpenAI account for higher limits
- Check OpenAI API status: https://status.openai.com/

### npm install fails
**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Port Already in Use
```
Error: Address already in use :::5000
```
**Solution:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

---

## 📊 Product Catalog

The application comes with 8 sample products across different categories:

| ID | Name | Category | Price | Tags |
|----|------|----------|-------|------|
| P001 | Gaming Laptop | Electronics | $1,299.99 | gaming, laptop, powerful, RTX |
| P002 | Budget Smartphone | Electronics | $199.99 | smartphone, budget, affordable, mobile |
| P003 | Wireless Earbuds | Audio | $79.99 | earbuds, wireless, audio, bluetooth |
| P004 | 4K Video Camera | Photography | $899.99 | camera, video, 4K, professional |
| P005 | Mechanical Keyboard | Peripherals | $149.99 | keyboard, mechanical, gaming |
| P006 | Fitness Smartwatch | Wearables | $249.99 | smartwatch, fitness, health |
| P007 | Portable SSD | Storage | $129.99 | storage, ssd, portable, backup |
| P008 | Ultrabook | Electronics | $999.99 | laptop, ultrabook, portable |

### Adding Your Own Products

Edit `backend/data/products.json`:

```json
{
  "id": "P009",
  "name": "Your Product Name",
  "category": "Category Name",
  "price": 999.99,
  "description": "Product description",
  "tags": ["tag1", "tag2", "tag3"]
}
```

---

## 🚀 Deployment

### Deploy Backend to Railway/Render

1. Push code to GitHub
2. Connect repository to [Railway](https://railway.app) or [Render](https://render.com)
3. Set environment variable: `OPENAI_API_KEY=your_key`
4. Deploy! Backend URL will be provided

### Deploy Frontend to Vercel

1. Connect GitHub repo to [Vercel](https://vercel.com)
2. Set environment variable:
   ```
   REACT_APP_API_URL=https://your-backend-url.railway.app
   ```
3. Deploy!

### Example Deployment URLs

- **Frontend**: https://product-discovery.vercel.app
- **Backend**: https://product-discovery-api.railway.app
- **API**: https://product-discovery-api.railway.app/api/ask

---

## 📈 Time Spent

- **Backend Setup & API**: ~45 minutes
- **LLM Integration**: ~30 minutes
- **Frontend UI & Components**: ~60 minutes
- **Styling & Responsiveness**: ~30 minutes
- **Testing & Documentation**: ~25 minutes
- **Total**: ~3 hours

---

## 🎓 Learning Points

This project demonstrates:

1. **Backend Development**
   - Express.js server setup
   - RESTful API design
   - Environment configuration
   - Error handling patterns

2. **Frontend Development**
   - React hooks (useState, useEffect)
   - Component composition
   - API integration with fetch
   - State management
   - Responsive design with CSS Grid/Flexbox

3. **AI/LLM Integration**
   - Prompt engineering
   - API integration with external services
   - Structured output parsing
   - Error handling for LLM failures

4. **Full-Stack Skills**
   - Client-server communication
   - JSON data handling
   - Configuration management
   - End-to-end feature implementation

---

## 📝 Code Quality

- **Clean, readable code** with comments
- **Error handling** at each layer
- **Reusable components** in React
- **Responsive design** for all devices
- **No console errors** or warnings
- **Security practices** (no hardcoded secrets)

---

## 🤝 Contributing

To extend this project:

1. **Add more products** - Edit `backend/data/products.json`
2. **Improve prompts** - Better LLM prompts in `backend/server.js`
3. **Add product detail pages** - Route to individual product pages
4. **Implement caching** - Cache LLM responses for common queries
5. **Add authentication** - Secure API with JWT tokens
6. **Database integration** - Replace JSON with MongoDB/PostgreSQL

---

## 📄 License

MIT - Feel free to use this project for learning and building your own applications.

---

## 🔗 Resources

- [OpenAI API Documentation](https://platform.openai.com/docs/api-reference)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev)
- [JavaScript Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [CSS Grid & Flexbox](https://css-tricks.com/)

---

## ✨ Summary

This project delivers a complete, working product discovery system with:
- ✅ Functional backend API with 8-product catalog
- ✅ AI-powered natural language search using OpenAI
- ✅ Beautiful, responsive React frontend
- ✅ Proper error handling and security practices
- ✅ Full documentation and setup instructions
- ✅ Example queries and testing methods

**Ready to discover products with AI! 🎉**

---

**Questions or issues?** Check the troubleshooting section or ensure:
1. Node.js is installed
2. Backend running on port 5000
3. Frontend running on port 3000
4. OPENAI_API_KEY is set correctly
5. You have internet connection for API calls
