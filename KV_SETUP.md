# Vercel KV Setup (Required for Persistent Storage)

Your NFC redirect manager now uses **Vercel KV** for persistent storage. Follow these steps to set it up:

## Step 1: Create Vercel KV Database

1. Go to https://vercel.com/dashboard
2. Click **Storage** in the top navigation
3. Click **Create Database**
4. Select **KV** (Key-Value Store)
5. Name it: `nfc-storage` (or whatever you prefer)
6. Click **Create**

## Step 2: Connect to Your Backend Project

1. After creating the database, you'll see a "Connect Project" section
2. Select your **backend project** (e.g., `nfc-redirect-manager`)
3. Click **Connect**
4. Vercel will automatically add the required environment variables:
   - `KV_REST_API_URL`
   - `KV_REST_API_TOKEN`
   - `KV_REST_API_READ_ONLY_TOKEN`
   - `KV_URL`

## Step 3: Redeploy Backend

1. Go to your backend project in Vercel
2. **Deployments** tab
3. Click the three dots on the latest deployment
4. Click **Redeploy**

**That's it!** Your data is now persistent.

## Verify It Works

1. Go to your frontend URL
2. Create a new NFC mapping
3. Wait a few minutes (or deploy again)
4. Refresh the page
5. Your mapping should still be there! ✅

## Free Tier Limits

Vercel KV free tier includes:
- **256 MB** storage
- **3,000** commands per day
- **256 MB** bandwidth per month

This is plenty for managing NFC tags. You'd need hundreds/thousands of tags to hit these limits.

## Troubleshooting

**Error: "Cannot read from Vercel KV"**
- Make sure you connected the KV database to your backend project
- Check that environment variables are set (Settings → Environment Variables)
- Redeploy after connecting the database

**Data still disappearing?**
- Check that `@vercel/kv` is installed (see `backend/package.json`)
- Make sure you're testing on the production deployment, not localhost
- Check Vercel logs for errors (Deployments → Click deployment → Runtime Logs)

## Local Development

Your local development still uses `db.json` file (no KV needed locally). Only production uses Vercel KV.
