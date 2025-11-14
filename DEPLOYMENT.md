# Vercel Deployment Guide

This guide will walk you through deploying both the backend and frontend to Vercel.

## Prerequisites

1. [Vercel account](https://vercel.com/signup) (free tier works great)
2. [Vercel CLI](https://vercel.com/docs/cli) installed: `npm i -g vercel`
3. Git repository (optional but recommended)

## Quick Deploy

### Option 1: Deploy via Vercel CLI (Recommended)

#### Step 1: Deploy Backend

```bash
cd backend
vercel
```

Follow the prompts:
- Set up and deploy? **Y**
- Which scope? Select your account
- Link to existing project? **N**
- What's your project's name? **nfc-redirect-backend** (or your choice)
- In which directory is your code located? **./**
- Want to override settings? **N**

After deployment, Vercel will give you a URL like:
```
https://nfc-redirect-backend.vercel.app
```

**Save this URL!** You'll need it for the frontend.

#### Step 2: Deploy Frontend

```bash
cd ../frontend
```

First, update your production environment variable:
```bash
# Create/edit .env.production
echo "VITE_API_URL=https://nfc-redirect-backend.vercel.app" > .env.production
```

Replace `nfc-redirect-backend.vercel.app` with your actual backend URL from Step 1.

Now deploy:
```bash
vercel
```

Follow the prompts:
- Set up and deploy? **Y**
- Which scope? Select your account
- Link to existing project? **N**
- What's your project's name? **nfc-redirect-frontend** (or your choice)
- In which directory is your code located? **./**
- Want to override settings? **N**

After deployment, you'll get a URL like:
```
https://nfc-redirect-frontend.vercel.app
```

### Option 2: Deploy via Vercel Dashboard

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your Git repository (or upload the folder)
3. Configure each project:

**Backend:**
- Framework Preset: Other
- Root Directory: `backend`
- Build Command: (leave empty)
- Output Directory: (leave empty)

**Frontend:**
- Framework Preset: Vite
- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variables:
  - `VITE_API_URL` = `https://your-backend-url.vercel.app`

## Production Setup

### Update Frontend Environment

After deploying the backend, update your frontend environment:

1. Go to your frontend project in Vercel Dashboard
2. Settings → Environment Variables
3. Add: `VITE_API_URL` = `https://your-backend-url.vercel.app`
4. Redeploy the frontend

Or via CLI:
```bash
cd frontend
vercel env add VITE_API_URL production
# Paste your backend URL when prompted
vercel --prod
```

## Important Notes

### Storage Limitation

⚠️ **The default setup uses in-memory storage on Vercel, which resets on every deployment.**

For production use, you should upgrade to persistent storage. Choose one option:

#### Option A: Vercel KV (Recommended - Free tier available)

1. Go to your Vercel dashboard
2. Storage → Create Database → KV
3. Link to your backend project
4. Update `storage.js` to use Vercel KV:

```javascript
import { kv } from '@vercel/kv';

export async function readDB() {
  const data = await kv.get('nfc-mappings');
  return data || { mappings: {} };
}

export async function writeDB(data) {
  await kv.set('nfc-mappings', data);
}
```

5. Install dependency: `npm install @vercel/kv`
6. Redeploy

#### Option B: Use a Database (PostgreSQL, MongoDB, etc.)

Update `storage.js` to connect to your preferred database service.

## Testing Your Deployment

1. Visit your frontend URL: `https://your-frontend.vercel.app`
2. Create a new NFC mapping
3. Copy the tag URL (it will use your production backend URL)
4. Test the redirect by visiting the tag URL
5. Write the tag URL to your NFC tag using an NFC writing app

## Custom Domain (Optional)

1. Go to your project in Vercel Dashboard
2. Settings → Domains
3. Add your custom domain
4. Update DNS records as instructed
5. Update `VITE_API_URL` in frontend to use your custom backend domain

Example:
- Backend: `https://api.mynfc.com`
- Frontend: `https://mynfc.com`

## Updating Your Deployment

### Automatic (with Git)

If you connected a Git repository, every push to main will auto-deploy.

### Manual

```bash
# Update backend
cd backend
vercel --prod

# Update frontend
cd ../frontend
vercel --prod
```

## Troubleshooting

### Frontend can't connect to backend

- Check `VITE_API_URL` environment variable
- Make sure you redeployed frontend after setting the variable
- Check browser console for CORS errors

### Data disappears after deployment

- This is expected with in-memory storage
- Upgrade to Vercel KV or a database (see Storage Limitation above)

### NFC tags not redirecting

- Make sure you're using the production URL (not localhost)
- Test the URL in a browser first
- Check that the mapping exists in your deployed app

## Monitoring

View logs and analytics in the Vercel Dashboard:
- Deployments → Select deployment → Runtime Logs
- Analytics tab for usage statistics

## Cost

Both the frontend and backend should fit comfortably in Vercel's free tier:
- 100 GB bandwidth per month
- Serverless function executions included
- Vercel KV free tier: 256 MB, 3000 requests/day

For production use with high traffic, consider upgrading to Pro ($20/month).
