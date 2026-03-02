# 🔑 Setting Up OpenAI API Key

## Getting Your OpenAI API Key

### Step 1: Create OpenAI Account
1. Visit https://platform.openai.com/signup
2. Sign up with email or Google/Microsoft account
3. Verify your email
4. Set up billing (requires valid payment method)

### Step 2: Generate API Key
1. Go to https://platform.openai.com/account/api-keys  
2. Click "+ Create new secret key"
3. Optionally name it (e.g., "Product Discovery Demo")
4. **IMPORTANT**: Copy the key immediately - You won't see it again!
5. Store it safely (password manager recommended)

Example key format: `sk-proj-abc123xyz...`

### Step 3: Configure Backend

#### Option A: Direct .env File (Local Testing)
Edit `backend/.env`:
```
OPENAI_API_KEY=sk-proj-your-actual-key-here
PORT=5000
NODE_ENV=development
```

#### Option B: Windows Command Prompt
```cmd
setx OPENAI_API_KEY "sk-proj-your-actual-key-here"
```
Then restart Command Prompt

#### Option C: Windows PowerShell
```powershell
$env:OPENAI_API_KEY = "sk-proj-your-actual-key-here"
```

#### Option D: macOS/Linux Terminal
```bash
export OPENAI_API_KEY="sk-proj-your-actual-key-here"
```

#### Option E: Cloud Deployment (Railway/Vercel)
1. Go to your platform's project settings
2. Find "Environment Variables" section
3. Add new variable:
   - Key: `OPENAI_API_KEY`
   - Value: `sk-proj-your-actual-key-here`
4. Deploy

## Verifying Your Setup

### Test 1: Check Environment Variable
```powershell
# Windows PowerShell
echo $env:OPENAI_API_KEY

# Command Prompt
echo %OPENAI_API_KEY%

# Linux/macOS
echo $OPENAI_API_KEY
```

Should print your API key.

### Test 2: Test Backend with API
```powershell
$query = @{query = "Show me gaming laptops"} | ConvertTo-Json
$response = Invoke-WebRequest -Uri "http://localhost:5000/api/ask" `
  -Method Post `
  -Headers @{"Content-Type"="application/json"} `
  -Body $query `
  -UseBasicParsing
$response.Content | ConvertFrom-Json | Format-List
```

Should return product recommendations.

### Test 3: Check OpenAI Account
1. Visit https://platform.openai.com/account/usage/overview
2. Should show your API calls
3. Check remaining credit balance

## Understanding OpenAI Pricing

### gpt-3.5-turbo (Our Model)
- **Input**: $0.002 per 1,000 tokens
- **Output**: $0.0015 per 1,000 tokens

### Typical Query Cost
Each "Ask" query to product discovery:
- Average input: 1,500 tokens = $0.003
- Average output: 200 tokens = $0.0003
- **Cost per query**: ~$0.0033 (about 0.3 cents)

### Cost Examples
- **10 queries/day**: $0.10/day = $3/month
- **100 queries/day**: $1/day = $30/month
- **1,000 queries/day**: $10/day = $300/month

## Setting Spending Limits

### Set Hard Limit
1. Go to https://platform.openai.com/account/billing/overview
2. Click "Limits" tab
3. Set "Hard limit" to prevent overspending
4. Example: $5/month for testing

### Monitor Usage
1. Check https://platform.openai.com/account/usage/overview daily
2. View usage breakdown by model
3. Set up email alerts

## Troubleshooting

### "Invalid OpenAI API key"
**Problem**: Key is wrong or not set
**Solution**:
1. Copy key again from https://platform.openai.com/account/api-keys
2. Make sure you're not using a deleted key
3. Verify no extra spaces in the key
4. Restart backend after changing .env

### "Rate limit exceeded"
**Problem**: Too many API calls too quickly
**Solution**:
1. Upgrade to paid plan (free plan has strict limits)
2. Wait a few minutes before trying again
3. Use response caching

### "API returned 401 Unauthorized"
**Problem**: Invalid key or key was deleted
**Solution**:
1. Generate a new key at https://platform.openai.com/account/api-keys
2. Update backend/.env
3. Verify billing is active

### "No credit balance"
**Problem**: Free trial expired or credit exhausted
**Solution**:
1. Add valid payment method
2. Upgrade to paid plan
3. Allow 24 hours for billing to process

## Best Practices

### Security
- ✅ Never commit `.env` file to git
- ✅ Use environment variables in production
- ✅ Regularly rotate API keys
- ✅ Use key restrictions if available
- ✅ Monitor usage for unauthorized access

### Cost Management
- ✅ Set spending limits ($5-10/month for testing)
- ✅ Monitor usage dashboard daily
- ✅ Implement response caching
- ✅ Use cheaper models when possible
- ✅ Batch requests efficiently

### Error Handling
- ✅ Implement retry logic with backoff
- ✅ Cache responses to avoid duplicate calls
- ✅ Use shorter prompts
- ✅ Set reasonable token limits
- ✅ Log all API calls

## Alternative Models (Optional)

If you want to reduce costs or use different providers:

### Cheapest: Ollama (Local, Free)
```javascript
const response = await fetch('http://localhost:11434/api/generate', {
  method: 'POST',
  body: JSON.stringify({
    model: 'mistral',
    prompt: userQuery
  })
});
```

### Alternative: Claude API
```javascript
const response = await fetch('https://api.anthropic.com/v1/messages', {
  headers: { 'x-api-key': process.env.CLAUDE_API_KEY }
});
```

### Alternative: Hugging Face
```javascript
const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
  headers: { Authorization: `Bearer ${process.env.HF_API_KEY}` }
});
```

## Expected LLM Responses

When you run a query like "Show me gaming laptops", the LLM should return:

```json
{
  "success": true,
  "query": "Show me gaming laptops",
  "productIds": ["P001"],
  "products": [
    {
      "id": "P001",
      "name": "Gaming Laptop",
      "category": "Electronics",
      "price": 1299.99,
      "description": "High-performance laptop with RTX 4080, 16GB RAM, perfect for gaming and 3D work",
      "tags": ["gaming", "laptop", "powerful", "RTX"]
    }
  ],
  "summary": "The Gaming Laptop is perfect for gaming with its high-end RTX 4080 GPU.",
  "reasoning": "The user requested gaming laptops and this product has gaming in its description and tags."
}
```

## Common Queries to Test

Once you have your API key set up:

1. "Show me budget electronics" → P002, P003, P007
2. "What's best for gaming?" → P001, P005
3. "I need something portable" → P003, P007, P008
4. "Professional camera for video" → P004
5. "Show me wearables" → P006
6. "What's under $200?" → P002, P003, P007
7. "Gaming setup" → P001, P005
8. "Storage solution" → P007

## Support

If you have issues with OpenAI API:

1. Check OpenAI Status: https://status.openai.com/
2. View API Docs: https://platform.openai.com/docs/
3. Community: https://community.openai.com/
4. Email Support: support@openai.com (for paid users)

## Free Tier Details

### OpenAI Free Trial
- **Duration**: 3 months from signup
- **Credit**: $5 USD (expires after 3 months)
- **Rate Limit**: 3 requests/minute
- **Models Available**: All

### After Free Trial
- **Cost**: Pay-as-you-go
- **Rate Limit**: Depends on usage tier
- **Minimum**: No minimum charge
- **Recommended**: Set spending limit ($5/month for testing)

## Next Steps

1. ✅ Get API key from OpenAI
2. ✅ Set OPENAI_API_KEY environment variable
3. ✅ Start backend with `npm start`
4. ✅ Test /api/ask endpoint  
5. ✅ Start frontend with `npm start`
6. ✅ Try natural language queries

---

**You're now ready to use AI-powered product discovery!**

For questions, see README.md or QUICKSTART.md
