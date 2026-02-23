# Mini Library Management System — Deployment Guide

## Overview

This document provides step-by-step instructions for deploying the Mini Library Management System to Vercel.

## Prerequisites

- GitHub account
- Vercel account (free tier is sufficient)
- Supabase project (already configured)

## Environment Variables

The following environment variables are required:

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | `https://ofsgdpmiikowdcanktrl.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous/public key | `eyJhbGciOiJIUzI1NiIs...` |
| `NEXT_PUBLIC_APP_URL` | Your production URL | `https://your-app.vercel.app` |

### Getting Your Supabase Keys

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project: **Mini Library** (ofsgdpmiikowdcanktrl)
3. Navigate to **Settings** → **API**
4. Copy the **Project URL** and **anon/public** key

## Deployment Steps

### One-click deploy (recommended)

1. **Import from GitHub:** [Deploy library_agents to Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fmohamad27911%2Flibrary_agents)
2. Sign in to Vercel with GitHub if prompted.
3. Add the environment variables below, then click **Deploy**.
4. Your live URL will be `https://<your-project-name>.vercel.app` (e.g. `https://library-agents.vercel.app`).

### Manual: Import from GitHub

Code is already at: **https://github.com/mohamad27911/library_agents**

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New..."** → **"Project"**
3. Select the **library_agents** repository (or import from the clone link above)
4. Vercel will detect Next.js automatically

### Step 3: Configure Environment Variables

In the Vercel project settings, add the following environment variables:

```
NEXT_PUBLIC_SUPABASE_URL=https://ofsgdpmiikowdcanktrl.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9mc2dkcG1paWtvd2RjYW5rdHJsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4MzgyMTksImV4cCI6MjA4NzQxNDIxOX0.AybESogl5oNyzs2hzcH1fRCvEY4ecfCGwGSFMtgKBvU
NEXT_PUBLIC_APP_URL=https://YOUR_PROJECT.vercel.app
```

**Note:** Replace `YOUR_PROJECT` with your actual Vercel project name.

### Step 4: Deploy

1. Click **"Deploy"**
2. Wait for the build to complete (usually 1-2 minutes)
3. Your app will be available at `https://YOUR_PROJECT.vercel.app`

### Step 5: Update Supabase Auth Redirect URLs (required for sign-in)

**Critical:** Set these in Supabase so sign-in and OAuth work and avoid redirect loops.

1. Go to [Supabase Dashboard](https://supabase.com/dashboard) → your project → **Authentication** → **URL Configuration**
2. Set **Site URL** to your exact production URL (must match `NEXT_PUBLIC_APP_URL` in Vercel), e.g.:
   ```
   https://agentsproj2-red.vercel.app
   ```
3. Under **Redirect URLs**, add (one per line):
   ```
   https://agentsproj2-red.vercel.app/callback
   https://agentsproj2-red.vercel.app/**
   ```
4. Save

**Vercel:** Set `NEXT_PUBLIC_APP_URL` in Project → Settings → Environment Variables to the same URL (e.g. `https://agentsproj2-red.vercel.app`) for **Production** and **Preview**. Redeploy after changing.

### Step 6: Enable Google OAuth (Sign in with Google)

If you see **"Unsupported provider: provider is not enabled"**, the Google provider is off in Supabase. Turn it on and add credentials:

1. **Google Cloud Console**
   - Go to [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services** → **Credentials**
   - **Create Credentials** → **OAuth client ID** (if prompted, set OAuth consent screen first: User type = External, add your app name and support email)
   - Application type: **Web application**
   - **Authorized redirect URIs** → **Add URI**:
     ```
     https://ofsgdpmiikowdcanktrl.supabase.co/auth/v1/callback
     ```
   - Copy the **Client ID** and **Client Secret**

2. **Supabase (required)**  
   - Open [Supabase Dashboard](https://supabase.com/dashboard) → your project → **Authentication** → **Providers**
   - Find **Google** and click it
   - Turn **Enable Sign in with Google** **ON**
   - Paste **Client ID** and **Client Secret** from step 1
   - Save

3. **Vercel**  
   - Ensure `NEXT_PUBLIC_APP_URL` is your production URL (e.g. `https://agentsproj2-red.vercel.app`) so "Continue with Google" redirects back to your app.

## Vercel Configuration

The project is pre-configured with optimal settings in `next.config.js`:

- **Build Command**: `next build` (default)
- **Output Directory**: `.next` (default)
- **Framework Preset**: Next.js (auto-detected)

### Security Headers

The following security headers are configured automatically:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

## Post-Deployment Checklist

- [ ] Verify the site loads correctly
- [ ] Test sign-up with email
- [ ] Test sign-in with email
- [ ] Test Google SSO (if configured)
- [ ] Verify book browsing works
- [ ] Test book borrowing flow
- [ ] Check admin panel access

## Troubleshooting

### 500: "Your project's URL and Key are required to create a Supabase client"
The app needs Supabase env vars in Vercel. Add them and redeploy:
1. Vercel Dashboard → your project → **Settings** → **Environment Variables**
2. Add for **Production** (and **Preview** if you use preview deployments):
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon/public key
   - `NEXT_PUBLIC_APP_URL` = your production URL (e.g. `https://your-app.vercel.app`)
3. **Redeploy**: Deployments → … on latest → **Redeploy** (env vars apply only to new deployments)

### Build Fails
- Check that all environment variables are set
- Ensure no TypeScript errors: `npm run build` locally

### Auth Not Working
- Verify Supabase URL and key are correct
- Check redirect URLs in Supabase dashboard
- Ensure `NEXT_PUBLIC_APP_URL` matches your deployment URL

### "Redirected you too many times" (ERR_TOO_MANY_REDIRECTS) or blank dashboard
- **Cause:** Session cookie was not set on the auth callback response, so after login the next request had no session and middleware sent you back to login.
- **Fix (already in code):** The callback route now sets session cookies on the redirect response. Ensure you have redeployed after the fix.
- **Also check:** Supabase **Site URL** and **Redirect URLs** match your production URL exactly (e.g. `https://agentsproj2-red.vercel.app` and `https://agentsproj2-red.vercel.app/callback`). Clear site cookies and try signing in again.

### Google Sign-In not working
- Confirm **NEXT_PUBLIC_APP_URL** in Vercel = your production URL (e.g. `https://agentsproj2-red.vercel.app`)
- In Supabase → Authentication → URL Configuration, **Redirect URLs** must include `https://your-domain/callback`
- In Google Cloud Console, authorized redirect URI must be `https://<your-supabase-ref>.supabase.co/auth/v1/callback`

### Database Connection Issues
- Verify Supabase project is running (not paused)
- Check that RLS policies are correctly applied

## Live URL

After you deploy (via the one-click link or Vercel dashboard), your **Production URL** will be shown in Vercel (e.g. `https://library-agents-xxx.vercel.app`). Update Supabase redirect URLs with that URL (see Step 5 above).

---

**Document Version**: 1.0  
**Last Updated**: 2026-02-23
