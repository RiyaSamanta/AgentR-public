# Render Deployment Guide

## Prerequisites
- GitHub account with repository access
- Render account (sign up at render.com)
- Environment variable values ready:
  - OpenAI API Key
  - Razorpay credentials
  - Email SMTP credentials

## Step-by-Step Deployment

### Step 1: Push Code to GitHub
Ensure all code is committed and pushed:
```bash
git add .
git commit -m "feat: Add Render deployment configuration"
git push origin main
```

### Step 2: Create Render Account & Connect GitHub
1. Go to https://render.com
2. Sign up or log in
3. Connect your GitHub account
4. Authorize Render to access your repository

### Step 3: Deploy Using Blueprint (Recommended)

#### Option A: Automatic Blueprint Deployment
1. Go to Render Dashboard
2. Click "New" → "Blueprint"
3. Select your GitHub repository
4. Render will detect `render.yaml` and show all services
5. Fill in the required environment variables (marked as `sync: false`)
6. Click "Apply" to create all services at once

#### Option B: Manual Service Creation

If blueprint doesn't work, create services manually:

### Step 4: Create PostgreSQL Database
1. Click "New" → "PostgreSQL"
2. Name: `literature-review-db`
3. Database: `literature_review`
4. User: `lit_review_user`
5. Region: Singapore (or closest to you)
6. Plan: Free
7. Click "Create Database"
8. **Copy the Internal Database URL** (starts with `postgres://`)

### Step 5: Create Redis Instance
1. Click "New" → "Redis"
2. Name: `literature-review-redis`
3. Region: Singapore
4. Plan: Free
5. Click "Create Redis"
6. **Copy the Internal Redis URL**

### Step 6: Create Backend Web Service
1. Click "New" → "Web Service"
2. Connect your GitHub repository
3. Select `literature-review-backend` directory (if monorepo)
4. Configuration:
   - **Name**: `literature-review-backend`
   - **Region**: Singapore
   - **Branch**: main
   - **Root Directory**: `literature-review-backend`
   - **Runtime**: Node
   - **Build Command**: `npm install && npx prisma generate && npx prisma migrate deploy && npm run build`
   - **Start Command**: `npm start`
   - **Plan**: Free

5. **Environment Variables** (click "Advanced" → "Add Environment Variable"):
   ```
   NODE_ENV=production
   DATABASE_URL=<paste-internal-database-url>
   REDIS_URL=<paste-internal-redis-url>
   JWT_SECRET=<generate-random-string-64-chars>
   JWT_EXPIRES_IN=7d
   OPENAI_API_KEY=<your-openai-key>
   EMAIL_HOST=<smtp-host>
   EMAIL_PORT=587
   EMAIL_USER=<email-user>
   EMAIL_PASSWORD=<email-password>
   EMAIL_FROM=<from-email>
   RAZORPAY_KEY_ID=<your-razorpay-key>
   RAZORPAY_KEY_SECRET=<your-razorpay-secret>
   FRONTEND_URL=<will-add-after-frontend-deployed>
   ```

6. Click "Create Web Service"
7. Wait for deployment to complete
8. **Copy the backend URL** (e.g., `https://literature-review-backend.onrender.com`)

### Step 7: Create Worker Services

Create 3 separate worker services with the same configuration except for the start command:

#### Email Worker
1. Click "New" → "Background Worker"
2. Connect repository → `literature-review-backend`
3. Configuration:
   - **Name**: `literature-review-email-worker`
   - **Region**: Singapore
   - **Build Command**: `npm install && npx prisma generate && npm run build`
   - **Start Command**: `npm run start:email-worker`
4. Environment Variables (same as backend but only need):
   ```
   NODE_ENV=production
   DATABASE_URL=<paste-internal-database-url>
   REDIS_URL=<paste-internal-redis-url>
   EMAIL_HOST=<smtp-host>
   EMAIL_PORT=587
   EMAIL_USER=<email-user>
   EMAIL_PASSWORD=<email-password>
   EMAIL_FROM=<from-email>
   ```
5. Create Worker

#### Project Worker
Repeat above with:
- **Name**: `literature-review-project-worker`
- **Start Command**: `npm run start:project-worker`
- Environment Variables:
  ```
  NODE_ENV=production
  DATABASE_URL=<paste-internal-database-url>
  REDIS_URL=<paste-internal-redis-url>
  OPENAI_API_KEY=<your-openai-key>
  ```

#### Paper Worker
Repeat above with:
- **Name**: `literature-review-paper-worker`
- **Start Command**: `npm run start:paper-worker`
- Environment Variables:
  ```
  NODE_ENV=production
  DATABASE_URL=<paste-internal-database-url>
  REDIS_URL=<paste-internal-redis-url>
  OPENAI_API_KEY=<your-openai-key>
  ```

### Step 8: Create Frontend Static Site
1. Click "New" → "Static Site"
2. Connect repository → `literature-review-frontend`
3. Configuration:
   - **Name**: `literature-review-frontend`
   - **Region**: Singapore
   - **Root Directory**: `literature-review-frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
4. Environment Variables:
   ```
   VITE_API_BASE_URL=<paste-backend-url>
   VITE_RAZORPAY_KEY_ID=<your-razorpay-key>
   ```
5. Click "Create Static Site"
6. **Copy the frontend URL** (e.g., `https://literature-review-frontend.onrender.com`)

### Step 9: Update Backend CORS
1. Go back to Backend Web Service
2. Add/Update environment variable:
   ```
   FRONTEND_URL=<paste-frontend-url>
   ```
3. Save and redeploy

### Step 10: Verify Deployment

Check each service:
- ✅ Database: Connected
- ✅ Redis: Running
- ✅ Backend: Health check at `<backend-url>/v1/health`
- ✅ Email Worker: Logs show "Email Worker is running"
- ✅ Project Worker: Logs show "Project Worker is running"
- ✅ Paper Worker: Logs show "Paper Worker is running"
- ✅ Frontend: Opens successfully

## Testing

1. **Register a new user** on the frontend
2. **Check email** for verification (if email worker is running)
3. **Create a project** and verify it processes
4. **Upload papers** and verify they get scored
5. **Test payment** (use Razorpay test mode)

## Troubleshooting

### Build Failures
- Check Node version (should be 18+)
- Verify all dependencies are in package.json
- Check build logs for specific errors

### Database Connection Errors
- Ensure DATABASE_URL is the **Internal Database URL**
- Verify Prisma migrations ran during build
- Check database is in the same region

### Workers Not Processing Jobs
- Verify REDIS_URL is correct
- Check worker logs for errors
- Ensure workers are running (not suspended)

### CORS Errors
- Verify FRONTEND_URL is set correctly in backend
- Check frontend is using correct API URL
- Ensure URLs don't have trailing slashes

### Free Tier Limitations
- Services spin down after 15 minutes of inactivity
- First request after spin-down takes ~30 seconds
- Database limited to 256MB
- Consider upgrading for production use

## Monitoring

- **Logs**: Each service has a "Logs" tab
- **Metrics**: View CPU, memory, and request metrics
- **Alerts**: Set up email alerts for failures

## Updating Deployment

When you push to GitHub:
1. Render auto-detects changes
2. Automatically rebuilds and redeploys
3. Zero-downtime deployment for web services

## Cost Estimate

Free tier includes:
- 750 hours/month for web services
- PostgreSQL: 256MB storage
- Redis: 25MB storage

For production, consider:
- Starter plan: $7/month per service
- PostgreSQL: $7/month (1GB)
- Redis: $10/month (100MB)

## Next Steps

1. Set up custom domain (optional)
2. Configure SSL (automatic with Render)
3. Set up monitoring and alerts
4. Plan for scaling (upgrade plans as needed)
