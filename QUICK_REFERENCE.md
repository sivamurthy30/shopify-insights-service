# Quick Reference Guide

## 🚀 Common Commands

### Development
```bash
# Start everything (automated)
./dev.sh

# Start backend only
npm run dev

# Start frontend only
cd client && npm start

# Run migrations
npm run migrate

# Seed demo data
npm run seed
```

### Database
```bash
# Create database
createdb shopify_insights

# Drop database
dropdb shopify_insights

# Connect to database
psql shopify_insights

# Backup database
pg_dump shopify_insights > backup.sql

# Restore database
psql shopify_insights < backup.sql
```

### Git
```bash
# Initial commit
git init
git add .
git commit -m "Initial commit: Shopify Insights Service"

# Push to GitHub
git remote add origin <your-repo-url>
git push -u origin main

# Create .gitignore
cat > .gitignore << EOF
node_modules/
.env
.DS_Store
*.log
build/
dist/
EOF
```

## 🔑 Environment Variables

### Backend (.env)
```bash
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/shopify_insights
JWT_SECRET=$(openssl rand -base64 32)
NODE_ENV=development
```

### Frontend (client/.env)
```bash
REACT_APP_API_URL=http://localhost:5000
```

## 📡 API Quick Reference

### Authentication
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"test123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"demo123"}'
```

### Tenants
```bash
# Get all tenants
curl http://localhost:5000/api/tenants \
  -H "Authorization: Bearer YOUR_TOKEN"

# Create tenant
curl -X POST http://localhost:5000/api/tenants \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"shop_name":"Test Store","shop_domain":"test.myshopify.com"}'
```

### Sync
```bash
# Trigger sync
curl -X POST http://localhost:5000/api/sync/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Insights
```bash
# Overview
curl http://localhost:5000/api/insights/1/overview \
  -H "Authorization: Bearer YOUR_TOKEN"

# Revenue trend
curl http://localhost:5000/api/insights/1/revenue-trend \
  -H "Authorization: Bearer YOUR_TOKEN"

# Top customers
curl http://localhost:5000/api/insights/1/top-customers \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🗄️ Database Queries

### Useful Queries
```sql
-- Check all tenants
SELECT * FROM tenants;

-- Check customers per tenant
SELECT tenant_id, COUNT(*) FROM customers GROUP BY tenant_id;

-- Check orders per tenant
SELECT tenant_id, COUNT(*), SUM(total_price) FROM orders GROUP BY tenant_id;

-- Top customers
SELECT email, total_spent, orders_count 
FROM customers 
WHERE tenant_id = 1 
ORDER BY total_spent DESC 
LIMIT 5;

-- Revenue by date
SELECT DATE(order_date) as date, COUNT(*), SUM(total_price) 
FROM orders 
WHERE tenant_id = 1 
GROUP BY DATE(order_date) 
ORDER BY date DESC;

-- Check sync status
SELECT id, shop_name, last_sync_at FROM tenants;

-- Recent events
SELECT * FROM events ORDER BY created_at DESC LIMIT 10;
```

### Database Maintenance
```sql
-- Vacuum database
VACUUM ANALYZE;

-- Check table sizes
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Check index usage
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;
```

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check if port 5000 is in use
lsof -i :5000

# Kill process on port 5000
kill -9 $(lsof -t -i:5000)

# Check environment variables
cat .env

# Check database connection
psql $DATABASE_URL
```

### Frontend won't start
```bash
# Check if port 3000 is in use
lsof -i :3000

# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear React cache
rm -rf client/node_modules/.cache
```

### Database connection issues
```bash
# Check PostgreSQL is running
pg_isready

# Start PostgreSQL (macOS)
brew services start postgresql

# Start PostgreSQL (Ubuntu)
sudo service postgresql start

# Check connection string
echo $DATABASE_URL
```

### Sync failing
```bash
# Check Shopify credentials
psql shopify_insights -c "SELECT id, shop_domain, access_token IS NOT NULL FROM tenants;"

# Check Shopify API access
curl https://YOUR_STORE.myshopify.com/admin/api/2024-01/shop.json \
  -H "X-Shopify-Access-Token: YOUR_TOKEN"

# Check logs
tail -f logs/app.log
```

## 📦 Deployment Checklist

### Pre-deployment
- [ ] Update .env with production values
- [ ] Generate strong JWT_SECRET
- [ ] Test all features locally
- [ ] Run migrations
- [ ] Commit all changes
- [ ] Push to GitHub

### Railway Deployment
```bash
# Install CLI
npm i -g @railway/cli

# Login
railway login

# Initialize
railway init

# Add PostgreSQL
railway add

# Set variables
railway variables set JWT_SECRET=$(openssl rand -base64 32)
railway variables set NODE_ENV=production

# Deploy
railway up

# Run migrations
railway run npm run migrate
railway run npm run seed
```

### Vercel Deployment (Frontend)
```bash
# Install CLI
npm i -g vercel

# Deploy
cd client
vercel

# Set environment variable
vercel env add REACT_APP_API_URL
```

## 🔍 Monitoring

### Health Check
```bash
# Check backend health
curl http://localhost:5000/health

# Expected response
{"status":"ok","timestamp":"2024-01-15T10:30:00.000Z"}
```

### Logs
```bash
# Backend logs (development)
npm run dev

# Backend logs (production - Railway)
railway logs

# Backend logs (production - Render)
# View in dashboard

# Frontend logs
cd client && npm start
```

### Database Monitoring
```sql
-- Active connections
SELECT count(*) FROM pg_stat_activity;

-- Long running queries
SELECT pid, now() - query_start as duration, query 
FROM pg_stat_activity 
WHERE state = 'active' 
ORDER BY duration DESC;

-- Database size
SELECT pg_size_pretty(pg_database_size('shopify_insights'));
```

## 🎯 Testing Shortcuts

### Quick Test Flow
```bash
# 1. Start services
./dev.sh

# 2. Open browser
open http://localhost:3000

# 3. Login with demo credentials
# Email: demo@example.com
# Password: demo123

# 4. Check health
curl http://localhost:5000/health

# 5. Test API
curl http://localhost:5000/api/tenants \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Load Testing
```bash
# Install Apache Bench
brew install httpd  # macOS
sudo apt-get install apache2-utils  # Ubuntu

# Test login endpoint
ab -n 100 -c 10 -p login.json -T application/json \
  http://localhost:5000/api/auth/login

# Test insights endpoint
ab -n 100 -c 10 -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/insights/1/overview
```

## 📝 Demo Video Script

### Timing Guide (7 minutes total)
- 0:00-0:30 - Introduction
- 0:30-2:00 - Authentication & Store Setup
- 2:00-4:00 - Dashboard & Analytics
- 4:00-5:30 - Technical Architecture
- 5:30-6:30 - Code Walkthrough
- 6:30-7:00 - Conclusion

### Recording Tips
```bash
# Screen recording (macOS)
# Cmd + Shift + 5

# Screen recording (Ubuntu)
sudo apt-get install kazam
kazam

# Video editing
# iMovie (macOS)
# OpenShot (Ubuntu)
```

## 🔗 Useful Links

### Documentation
- [Shopify API Docs](https://shopify.dev/docs/api/admin-rest)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Express.js Docs](https://expressjs.com/)
- [React Docs](https://react.dev/)
- [Recharts Docs](https://recharts.org/)

### Deployment
- [Railway](https://railway.app/)
- [Render](https://render.com/)
- [Vercel](https://vercel.com/)
- [Heroku](https://heroku.com/)

### Tools
- [Postman](https://www.postman.com/)
- [pgAdmin](https://www.pgadmin.org/)
- [VS Code](https://code.visualstudio.com/)

## 💡 Pro Tips

### Development
- Use nodemon for auto-restart
- Enable React DevTools
- Use PostgreSQL GUI (pgAdmin/Postico)
- Keep terminal logs visible
- Use Postman for API testing

### Debugging
- Check browser console for errors
- Use `console.log` strategically
- Check network tab for API calls
- Verify database state with SQL
- Test API endpoints with curl

### Performance
- Add database indexes
- Use connection pooling
- Minimize API calls
- Optimize queries
- Cache frequently accessed data

### Security
- Never commit .env file
- Use strong JWT secrets
- Validate all inputs
- Sanitize user data
- Keep dependencies updated

## 📞 Support

### Getting Help
- Check documentation first
- Search GitHub issues
- Review error logs
- Test with curl
- Verify database state

### Common Issues
1. **Port already in use** → Kill process or use different port
2. **Database connection failed** → Check DATABASE_URL
3. **JWT token invalid** → Re-login to get new token
4. **Sync failing** → Verify Shopify credentials
5. **CORS error** → Check backend CORS config

## ✅ Final Checklist

Before submission:
- [ ] All features working
- [ ] Documentation complete
- [ ] Code committed to GitHub
- [ ] Backend deployed
- [ ] Frontend deployed
- [ ] Demo video recorded
- [ ] URLs added to README
- [ ] Tested end-to-end
- [ ] Demo credentials work
- [ ] No sensitive data exposed
