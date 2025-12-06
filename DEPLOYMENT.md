# Deployment Guide

## Quick Deployment Steps

### 1. Backend Deployment (Railway/Render)

#### Using Railway

1. **Install Railway CLI**
```bash
npm i -g @railway/cli
```

2. **Login and Initialize**
```bash
railway login
railway init
```

3. **Add PostgreSQL Database**
```bash
railway add
# Select PostgreSQL
```

4. **Set Environment Variables**
```bash
railway variables set JWT_SECRET=$(openssl rand -base64 32)
railway variables set NODE_ENV=production
```

5. **Deploy**
```bash
railway up
```

6. **Run Migrations**
```bash
railway run npm run migrate
railway run npm run seed
```

#### Using Render

1. Go to [render.com](https://render.com) and create account
2. Click "New +" → "Web Service"
3. Connect your GitHub repo
4. Configure:
   - **Name**: shopify-insights-api
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add PostgreSQL database (New + → PostgreSQL)
6. Set environment variables:
   - `DATABASE_URL`: (auto-filled from PostgreSQL)
   - `JWT_SECRET`: Generate with `openssl rand -base64 32`
   - `NODE_ENV`: production
7. Deploy and run migrations via Shell:
```bash
npm run migrate
npm run seed
```

### 2. Frontend Deployment (Vercel)

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Build and Deploy**
```bash
cd client
vercel
```

3. **Set Environment Variable**
In Vercel dashboard, add:
- `REACT_APP_API_URL`: Your backend URL (e.g., https://your-app.railway.app)

4. **Update API Base URL**
In `client/src/App.js`, add:
```javascript
axios.defaults.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
```

### 3. Alternative: Deploy Both on Render

**Backend**: Follow steps above

**Frontend**:
1. New + → Static Site
2. Build Command: `cd client && npm install && npm run build`
3. Publish Directory: `client/build`
4. Add environment variable pointing to backend

## Database Setup

### Local PostgreSQL
```bash
# Install PostgreSQL
brew install postgresql  # macOS
sudo apt-get install postgresql  # Ubuntu

# Create database
createdb shopify_insights

# Run migrations
npm run migrate
npm run seed
```

### Production PostgreSQL
- Railway: Automatically provisioned
- Render: Add PostgreSQL service
- Heroku: `heroku addons:create heroku-postgresql:mini`

## Environment Variables Checklist

### Backend (.env)
```
PORT=5000
DATABASE_URL=postgresql://user:pass@host:5432/dbname
JWT_SECRET=your-super-secret-key-min-32-chars
NODE_ENV=production
```

### Frontend
```
REACT_APP_API_URL=https://your-backend-url.com
```

## Post-Deployment Checklist

- [ ] Backend health check: `https://your-api.com/health`
- [ ] Database migrations run successfully
- [ ] Demo user created (email: demo@example.com, password: demo123)
- [ ] Frontend can connect to backend
- [ ] CORS configured correctly
- [ ] JWT authentication working
- [ ] Shopify API integration tested

## Monitoring & Maintenance

### Health Checks
```bash
# Backend
curl https://your-api.com/health

# Should return: {"status":"ok","timestamp":"..."}
```

### Logs
- Railway: `railway logs`
- Render: View in dashboard
- Heroku: `heroku logs --tail`

### Database Backups
- Railway: Automatic daily backups
- Render: Configure in PostgreSQL settings
- Manual: `pg_dump $DATABASE_URL > backup.sql`

## Troubleshooting

### CORS Issues
Add frontend URL to CORS whitelist in `server.js`:
```javascript
app.use(cors({
  origin: ['https://your-frontend.vercel.app', 'http://localhost:3000']
}));
```

### Database Connection Issues
- Check DATABASE_URL format
- Ensure SSL is enabled for production
- Verify firewall rules

### Build Failures
- Clear node_modules: `rm -rf node_modules && npm install`
- Check Node version compatibility (v16+)
- Verify all dependencies in package.json

## Scaling Considerations

### Horizontal Scaling
- Use load balancer (Railway/Render handle this)
- Ensure stateless backend (JWT auth ✓)
- Database connection pooling configured ✓

### Performance Optimization
- Add Redis for caching (future enhancement)
- Enable gzip compression
- Optimize database queries with indexes ✓
- Use CDN for frontend assets

## Security Hardening

### Production Checklist
- [ ] Change JWT_SECRET from default
- [ ] Enable HTTPS only
- [ ] Add rate limiting
- [ ] Implement HMAC webhook verification
- [ ] Encrypt Shopify access tokens at rest
- [ ] Regular dependency updates
- [ ] SQL injection protection (parameterized queries ✓)

## Cost Estimates

### Free Tier Options
- **Railway**: $5 credit/month (enough for small apps)
- **Render**: Free tier available (spins down after inactivity)
- **Vercel**: Free for personal projects
- **Total**: $0-10/month for hobby projects

### Production Tier
- **Railway**: ~$20-50/month
- **Render**: ~$25-50/month
- **Vercel**: Free (frontend)
- **Total**: ~$25-50/month

## Demo Video Script

1. **Introduction** (30s)
   - "Hi, I'm [name], and this is my Shopify Insights Service"
   - Show deployed app URL

2. **Authentication** (1 min)
   - Register new user
   - Login with demo credentials
   - Show JWT token flow

3. **Store Onboarding** (1.5 min)
   - Add new Shopify store
   - Explain multi-tenant architecture
   - Show tenant isolation

4. **Data Sync** (1.5 min)
   - Trigger manual sync
   - Explain Shopify API integration
   - Show data ingestion process

5. **Dashboard Analytics** (2 min)
   - Overview metrics
   - Revenue trend chart
   - Top customers table
   - Product performance

6. **Architecture & Design** (1 min)
   - Show architecture diagram
   - Explain database schema
   - Discuss scalability

7. **Conclusion** (30s)
   - Recap features
   - Mention future enhancements
   - Thank you

## Next Steps

1. Record demo video (max 7 minutes)
2. Push to GitHub with clean commit history
3. Update README with deployed URLs
4. Test all features in production
5. Submit assignment with:
   - GitHub repo link
   - Deployed app URL
   - Demo video link
   - Documentation
