# 🌐 Deployment Guide

## Overview

This guide explains how to deploy your **Product Discovery with AI Assist** application to the cloud.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    User Browser                         │
├─────────────────────────────────────────────────────────┤
│  React Frontend (Vercel)                                │
│  - http://your-app.vercel.app                           │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ↓ FETCH (REST API)                                     │
│                                                          │
├─────────────────────────────────────────────────────────┤
│  Express Backend (Railway/Render)                       │
│  - https://your-api.railway.app                         │
├─────────────────────────────────────────────────────────┤
│  - GET /api/products                                    │
│  - POST /api/ask (calls OpenAI)                         │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ↓ HTTPS                                                │
│                                                          │
├─────────────────────────────────────────────────────────┤
│  OpenAI API                                             │
│  - gpt-3.5-turbo model                                  │
└─────────────────────────────────────────────────────────┘
```

---

## Option 1: Deploy to Vercel + Railway (Recommended)

### Part 1: Deploy Backend to Railway

#### 1.1 Create Railway Account
1. Go to https://railway.app
2. Sign up with GitHub/Google
3. Create a new project

#### 1.2 Connect Your Repository
1. Click "New Project" → "Deploy from GitHub"
2. Select your repository
3. Select "backend" as the root directory
4. Click "Deploy"

#### 1.3 Set Environment Variables
1. Go to your project settings → Variables
2. Add `OPENAI_API_KEY` and set your key
3. Ensure `PORT` is set to `5000` (or leave if Railway assigns)
4. Go to "Deployments" to get your backend URL

**Your backend URL will be**: `https://your-project.railway.app`

### Part 2: Deploy Frontend to Vercel

#### 2.1 Create Vercel Account
1. Go to https://vercel.com
2. Sign up with GitHub
3. Import your project

#### 2.2 Configure Frontend
1. Select "Next.js" project type (for React with Create React App)
2. Set "Root Directory" to `frontend`
3. Add environment variable:
   - Key: `REACT_APP_API_URL`
   - Value: `https://your-project.railway.app` (your Railway URL)

#### 2.3 Deploy
1. Click "Deploy"
2. Wait for deployment to complete
3. Your frontend URL: `https://your-project.vercel.app`

### Part 3: Enable CORS
Update `backend/server.js` to allow Vercel domain:

```javascript
// Instead of:
app.use(cors());

// Use:
app.use(cors({
  origin: ['https://your-project.vercel.app', 'http://localhost:3000'],
  credentials: true
}));
```

---

## Option 2: Deploy to Heroku (Alternative)

### Backend on Heroku

#### 2.1 Create Heroku Account
1. Go to https://www.heroku.com
2. Sign up
3. Create a new app

#### 2.2 Deploy Backend
```bash
# Install Heroku CLI
npm install -g heroku

# Login to Heroku
heroku login

# From project root
cd backend
heroku create your-app-name
heroku config:set OPENAI_API_KEY=sk-proj-...
git push heroku main

# Get your URL
heroku apps:info your-app-name
```

#### 2.3 Deploy Frontend
Use Vercel (Step from Option 1, Part 2) with environment variable:
```
REACT_APP_API_URL=https://your-app-name.herokuapp.com
```

---

## Option 3: Deploy Locally with Ngrok (Testing)

For testing deployed frontend against local backend:

```bash
# Install ngrok
npm install -g ngrok

# Terminal 1: Start backend
cd backend
npm start

# Terminal 2: Tunnel backend
ngrok http 5000

# Copy ngrok URL (e.g., https://abc123.ngrok.io)

# Terminal 3: Start frontend with API URL
cd frontend
set REACT_APP_API_URL=https://abc123.ngrok.io
npm start
```

---

## Environment Variables

### Backend (.env)
```
OPENAI_API_KEY=sk-proj-your-actual-key
PORT=5000
NODE_ENV=production
```

### Frontend (.env)
```
REACT_APP_API_URL=https://your-backend-url.railway.app
```

---

## Database Setup (Optional Future)

If you want to add a database later:

### Option A: MongoDB Atlas
```javascript
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI);
```

### Option B: PostgreSQL
```javascript
const { Pool } = require('pg');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});
```

---

## Monitoring & Logging

### Backend Logs
- **Railway**: Go to Deployments → Logs
- **Heroku**: `heroku logs --tail --app your-app-name`

### Frontend Errors
- Vercel: Analytics → Performance
- Browser DevTools: F12 → Console

### Track OpenAI Usage
- Go to https://platform.openai.com/account/usage/overview
- Set API key limits for cost control
- Monitor monthly costs

---

## Cost Estimation

### Free Tier Options

**Vercel** (Frontend)
- Free tier: 100GB bandwidth/month
- Unlimited deployments
- Cost: **$0**

**Railway** (Backend)
- Free tier: $5 credit/month
- Typical usage: $2-5/month
- Cost: **~$2-5/month**

**OpenAI API** (LLM)
- gpt-3.5-turbo: $0.002 per 1K input tokens, $0.0015 per 1K output tokens
- 100 queries/day ≈ $2-5/month
- Cost: **$2-5/month** (highly variable)

**Total Monthly Cost**: ~$4-10/month for moderate usage

---

## Performance Tips

1. **Cache LLM Responses**
```javascript
const cache = new Map();
app.post('/api/ask', async (req, res) => {
  const cacheKey = req.body.query;
  if (cache.has(cacheKey)) {
    return res.json(cache.get(cacheKey));
  }
  // ... LLM call ...
  cache.set(cacheKey, response);
});
```

2. **Add Rate Limiting**
```bash
npm install express-rate-limit
```

3. **Compress Responses**
```javascript
const compression = require('compression');
app.use(compression());
```

4. **Only Load Necessary Frontend**
```javascript
// Code splitting in React
const ProductList = React.lazy(() => import('./components/ProductList'));
```

---

## Security Checklist

Before deploying to production:

- [ ] Remove `.env` from git (check .gitignore)
- [ ] Use HTTPS only (all platforms provide this)
- [ ] Set API key in environment variables (not in code)
- [ ] Add CORS whitelist (Vercel domain)
- [ ] Enable rate limiting on backend
- [ ] Add request validation
- [ ] Set API key spending limits in OpenAI
- [ ] Use environment-specific configs
- [ ] Enable error logging
- [ ] Hide sensitive errors from users

---

## Troubleshooting Deployments

### "OPENAI_API_KEY is not set"
**Fix**: Add environment variable in platform settings

### "CORS error from frontend"
**Fix**: Update CORS origin in backend for your Vercel URL

### "Cannot find module 'express'"
**Fix**: Ensure `package.json` and `package-lock.json` are committed

### "React app not compiling"
**Fix**: Check for TypeScript errors, ensure Node version matches

### "API requests timeout"
**Fix**: Increase timeout in Vercel settings, or implement retry logic

---

## Rollback Plan

If deployment breaks:

1. **Vercel**: Use "Deployments" tab to revert to previous version
2. **Railway**: Use "Deployments" → select previous version
3. **Heroku**: `heroku releases:rollback`

---

## CI/CD Pipeline (Optional)

Automatic deployment on git push:

### GitHub Actions
```yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

---

## Post-Deployment Testing

1. **Check Frontend Loads**
   - Visit your Vercel URL
   - Check browser console for errors

2. **Test API Endpoints**
   ```bash
   curl https://your-api-url/api/products
   curl -X POST https://your-api-url/api/ask \
     -H "Content-Type: application/json" \
     -d '{"query":"test"}'
   ```

3. **Load Test** (optional)
   ```bash
   npm install -g artillery
   artillery quick --count 10 https://your-api-url/api/products
   ```

---

## Summary

| Step | Platform | Time | Cost |
|------|----------|------|------|
| Deploy Backend | Railway | 5 min | ~$2-5/mo |
| Deploy Frontend | Vercel | 5 min | Free |
| Configure APIs | Manual | 5 min | - |
| **Total** | - | **~15 minutes** | **~$2-5/mo** |

Your application is now live on the internet! 🎉

```
✅ Frontend: https://your-project.vercel.app
✅ Backend: https://your-backend.railway.app
✅ Database: (Optional)
✅ Monitoring: Platform dashboards
```

---

**Keep Costs Low**: Monitor API usage and set spending limits!

For questions, refer to [README.md](README.md) or [QUICKSTART.md](QUICKSTART.md)
