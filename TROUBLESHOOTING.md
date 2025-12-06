# Troubleshooting Guide

## Common Issues and Solutions

### 🔴 Backend Issues

#### Issue: Backend won't start
**Error**: `Error: listen EADDRINUSE: address already in use :::5000`

**Solution**:
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 $(lsof -t -i:5000)

# Or use a different port
PORT=5001 npm run dev
```

---

#### Issue: Database connection failed
**Error**: `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Solution**:
```bash
# Check if PostgreSQL is running
pg_isready

# Start PostgreSQL (macOS)
brew services start postgresql

# Start PostgreSQL (Ubuntu)
sudo service postgresql start

# Check DATABASE_URL in .env
cat .env | grep DATABASE_URL
```

---

#### Issue: JWT_SECRET not set
**Error**: `Error: secretOrPrivateKey must have a value`

**Solution**:
```bash
# Generate a new JWT secret
openssl rand -base64 32

# Add to .env file
echo "JWT_SECRET=$(openssl rand -base64 32)" >> .env
```

---

#### Issue: Migrations fail
**Error**: `relation "users" already exists`

**Solution**:
```bash
# Drop all tables and recreate
psql shopify_insights -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"

# Run migrations again
npm run migrate
```

---

### 🔵 Frontend Issues

#### Issue: Frontend won't start
**Error**: `Error: EADDRINUSE: address already in use :::3000`

**Solution**:
```bash
# Kill process on port 3000
kill -9 $(lsof -t -i:3000)

# Or use a different port
PORT=3001 npm start
```

---

#### Issue: API calls failing
**Error**: `Network Error` or `CORS error`

**Solution**:
1. Check backend is running: `curl http://localhost:5000/health`
2. Check proxy in `client/package.json`:
```json
"proxy": "http://localhost:5000"
```
3. Restart both servers

---

#### Issue: Module not found
**Error**: `Module not found: Can't resolve 'recharts'`

**Solution**:
```bash
cd client
rm -rf node_modules package-lock.json
npm install
```

---

### 🟢 Database Issues

#### Issue: Database doesn't exist
**Error**: `database "shopify_insights" does not exist`

**Solution**:
```bash
# Create database
createdb shopify_insights

# Run migrations
npm run migrate

# Seed data
npm run seed
```

---

#### Issue: Permission denied
**Error**: `permission denied for table users`

**Solution**:
```bash
# Grant permissions
psql shopify_insights -c "GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_user;"
psql shopify_insights -c "GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_user;"
```

---

#### Issue: Too many connections
**Error**: `sorry, too many clients already`

**Solution**:
```bash
# Check active connections
psql shopify_insights -c "SELECT count(*) FROM pg_stat_activity;"

# Kill idle connections
psql shopify_insights -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE state = 'idle';"

# Increase max connections (postgresql.conf)
max_connections = 100
```

---

### 🟡 Shopify Integration Issues

#### Issue: Sync fails with 401
**Error**: `Shopify API Error: 401 Unauthorized`

**Solution**:
1. Check access token is correct
2. Verify API scopes are configured
3. Check store domain format: `store-name.myshopify.com`
4. Test API access:
```bash
curl https://YOUR_STORE.myshopify.com/admin/api/2024-01/shop.json \
  -H "X-Shopify-Access-Token: YOUR_TOKEN"
```

---

#### Issue: Webhook not receiving data
**Error**: Webhook endpoint not being called

**Solution**:
1. Check webhook URL is publicly accessible
2. Use ngrok for local testing:
```bash
ngrok http 5000
# Use ngrok URL in Shopify webhook config
```
3. Verify webhook topic is correct
4. Check Shopify webhook logs in admin

---

#### Issue: Rate limit exceeded
**Error**: `429 Too Many Requests`

**Solution**:
1. Implement exponential backoff
2. Reduce sync frequency
3. Use GraphQL API instead of REST
4. Cache frequently accessed data

---

### 🟠 Authentication Issues

#### Issue: Token expired
**Error**: `401 Unauthorized` or `Invalid token`

**Solution**:
```bash
# Login again to get new token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"demo123"}'
```

---

#### Issue: Password hash error
**Error**: `Error: data and hash arguments required`

**Solution**:
```bash
# Check bcrypt is installed
npm list bcryptjs

# Reinstall if needed
npm install bcryptjs
```

---

### 🟣 Deployment Issues

#### Issue: Build fails on Railway/Render
**Error**: `npm ERR! missing script: build`

**Solution**:
Add to `package.json`:
```json
"scripts": {
  "build": "npm run client:install && npm run client:build"
}
```

---

#### Issue: Environment variables not set
**Error**: `undefined` for process.env variables

**Solution**:
1. Check variables are set in platform dashboard
2. Restart service after adding variables
3. Use correct variable names (case-sensitive)

---

#### Issue: Database migrations not run
**Error**: `relation "users" does not exist`

**Solution**:
```bash
# Railway
railway run npm run migrate

# Render
# Use Shell in dashboard
npm run migrate

# Heroku
heroku run npm run migrate
```

---

### 🔴 Performance Issues

#### Issue: Slow API responses
**Symptom**: Requests taking > 1 second

**Solution**:
1. Check database indexes:
```sql
SELECT * FROM pg_indexes WHERE schemaname = 'public';
```
2. Analyze slow queries:
```sql
EXPLAIN ANALYZE SELECT * FROM orders WHERE tenant_id = 1;
```
3. Add missing indexes
4. Optimize queries

---

#### Issue: High memory usage
**Symptom**: Server crashes or becomes unresponsive

**Solution**:
1. Check for memory leaks
2. Limit result set sizes
3. Use pagination
4. Increase server memory
5. Implement caching

---

### 🟢 Development Issues

#### Issue: Nodemon not restarting
**Symptom**: Changes not reflected

**Solution**:
```bash
# Kill nodemon
pkill -f nodemon

# Restart
npm run dev

# Or use --legacy-watch flag
nodemon --legacy-watch server.js
```

---

#### Issue: React hot reload not working
**Symptom**: Need to manually refresh browser

**Solution**:
```bash
# Clear cache
rm -rf client/node_modules/.cache

# Restart
cd client && npm start
```

---

## 🔍 Debugging Tips

### Backend Debugging

1. **Enable detailed logging**:
```javascript
// Add to server.js
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`, req.body);
  next();
});
```

2. **Check database queries**:
```javascript
// Add before pool.query
console.log('Query:', query, params);
```

3. **Test API with curl**:
```bash
curl -v http://localhost:5000/api/tenants \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Frontend Debugging

1. **Check browser console**: F12 → Console
2. **Check network tab**: F12 → Network
3. **Use React DevTools**: Install extension
4. **Add console.logs**:
```javascript
console.log('State:', state);
console.log('Response:', response.data);
```

### Database Debugging

1. **Check table contents**:
```sql
SELECT * FROM users;
SELECT * FROM tenants;
SELECT * FROM customers LIMIT 10;
```

2. **Check relationships**:
```sql
SELECT t.shop_name, COUNT(c.id) as customer_count
FROM tenants t
LEFT JOIN customers c ON t.id = c.tenant_id
GROUP BY t.id, t.shop_name;
```

3. **Check for orphaned records**:
```sql
SELECT * FROM orders WHERE customer_id NOT IN (SELECT id FROM customers);
```

## 🆘 Getting Help

### Before Asking for Help

1. **Check error message carefully**
2. **Search error in documentation**
3. **Check logs** (backend, frontend, database)
4. **Try the solutions above**
5. **Test with curl/Postman**

### Information to Provide

When asking for help, include:
- Error message (full stack trace)
- What you were trying to do
- What you expected to happen
- What actually happened
- Your environment (OS, Node version, etc.)
- Relevant code snippets
- Steps to reproduce

### Useful Commands for Diagnostics

```bash
# System info
node --version
npm --version
psql --version

# Check running processes
ps aux | grep node
ps aux | grep postgres

# Check ports in use
lsof -i :5000
lsof -i :3000

# Check environment
env | grep DATABASE
env | grep JWT

# Check logs
tail -f logs/app.log
tail -f logs/error.log

# Database status
pg_isready
psql -l
```

## 📞 Support Resources

### Documentation
- [README.md](README.md) - Setup and overview
- [API.md](API.md) - API reference
- [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment guide
- [QUICK_REFERENCE.md](QUICK_REFERENCE.md) - Common commands

### External Resources
- [Node.js Docs](https://nodejs.org/docs/)
- [Express.js Docs](https://expressjs.com/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [React Docs](https://react.dev/)
- [Shopify API Docs](https://shopify.dev/docs/api)

### Community
- Stack Overflow
- GitHub Issues
- Reddit (r/node, r/reactjs)
- Discord communities

## ✅ Prevention Tips

### Best Practices

1. **Always use .env for secrets**
2. **Keep dependencies updated**
3. **Test locally before deploying**
4. **Use version control (git)**
5. **Read error messages carefully**
6. **Check logs regularly**
7. **Backup database before migrations**
8. **Use meaningful commit messages**
9. **Document your changes**
10. **Test edge cases**

### Development Workflow

1. Make small, incremental changes
2. Test after each change
3. Commit working code
4. Use feature branches
5. Review code before merging
6. Keep documentation updated
7. Monitor logs during development
8. Use debugger when needed

---

**Still having issues?** Check the [QUICK_REFERENCE.md](QUICK_REFERENCE.md) for common commands and solutions.
