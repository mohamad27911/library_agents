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

### Step 1: Push Code to GitHub

1. Initialize git repository (if not already done):
```bash
git init
git add .
git commit -m "Initial commit: Mini Library Management System"
```

2. Create a new repository on GitHub

3. Push to GitHub:
```bash
git remote add origin https://github.com/YOUR_USERNAME/mini-library.git
git branch -M main
git push -u origin main
```

### Step 2: Import to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New..."** → **"Project"**
3. Select your GitHub repository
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

### Step 5: Update Supabase Auth Redirect URLs

After deployment, update Supabase to allow OAuth redirects:

1. Go to Supabase Dashboard → **Authentication** → **URL Configuration**
2. Add your production URL to **Site URL**:
   ```
   https://YOUR_PROJECT.vercel.app
   ```
3. Add to **Redirect URLs**:
   ```
   https://YOUR_PROJECT.vercel.app/callback
   ```

### Step 6: Configure Google OAuth (Optional)

If using Google SSO:

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create OAuth 2.0 credentials
3. Add authorized redirect URI:
   ```
   https://ofsgdpmiikowdcanktrl.supabase.co/auth/v1/callback
   ```
4. In Supabase → **Authentication** → **Providers** → **Google**:
   - Enable Google provider
   - Add your Client ID and Client Secret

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

### Build Fails
- Check that all environment variables are set
- Ensure no TypeScript errors: `npm run build` locally

### Auth Not Working
- Verify Supabase URL and key are correct
- Check redirect URLs in Supabase dashboard
- Ensure `NEXT_PUBLIC_APP_URL` matches your deployment URL

### Database Connection Issues
- Verify Supabase project is running (not paused)
- Check that RLS policies are correctly applied

## Live URL

**Production URL:** `https://mini-library-xxx.vercel.app`

*(Update this with your actual URL after deployment)*

---

**Document Version**: 1.0  
**Last Updated**: 2026-02-23
