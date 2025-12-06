# Testing Guide

## Manual Testing Checklist

### 1. Authentication Tests

#### Register New User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "test123"
  }'
```

Expected: 201 status, user object + JWT token

#### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@example.com",
    "password": "demo123"
  }'
```

Expected: 200 status, user object + JWT token

#### Invalid Credentials
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@example.com",
    "password": "wrongpassword"
  }'
```

Expected: 401 status, error message

### 2. Tenant Management Tests

#### Get All Tenants
```bash
curl http://localhost:5000/api/tenants \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Expected: Array of tenant objects

#### Create New Tenant
```bash
curl -X POST http://localhost:5000/api/tenants \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "shop_name": "Test Store",
    "shop_domain": "test-store.myshopify.com",
    "access_token": "shpat_xxxxx"
  }'
```

Expected: 201 status, tenant object

#### Get Tenant by ID
```bash
curl http://localhost:5000/api/tenants/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Expected: Tenant object

### 3. Data Sync Tests

#### Trigger Manual Sync
```bash
curl -X POST http://localhost:5000/api/sync/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Expected: Sync results with counts

### 4. Insights API Tests

#### Dashboard Overview
```bash
curl http://localhost:5000/api/insights/1/overview \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Expected: Overview metrics object

#### Revenue Trend
```bash
curl http://localhost:5000/api/insights/1/revenue-trend \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Expected: Array of daily revenue data

#### Top Customers
```bash
curl http://localhost:5000/api/insights/1/top-customers \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Expected: Array of top 5 customers

#### Product Performance
```bash
curl http://localhost:5000/api/insights/1/product-performance \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Expected: Array of product metrics

### 5. Webhook Tests

#### Simulate Shopify Webhook
```bash
curl -X POST http://localhost:5000/webhooks/shopify/1 \
  -H "Content-Type: application/json" \
  -H "X-Shopify-Topic: orders/create" \
  -d '{
    "id": 12345,
    "order_number": "1001",
    "total_price": "99.99",
    "created_at": "2024-01-01T00:00:00Z",
    "customer": {
      "id": 67890,
      "email": "customer@example.com",
      "first_name": "John",
      "last_name": "Doe"
    },
    "line_items": [
      {
        "product_id": 111,
        "title": "Test Product",
        "quantity": 2,
        "price": "49.99"
      }
    ]
  }'
```

Expected: 200 status, webhook processed

## Frontend Testing

### User Flow Tests

1. **Registration Flow**
   - Navigate to /register
   - Fill in name, email, password
   - Submit form
   - Should redirect to dashboard

2. **Login Flow**
   - Navigate to /login
   - Enter demo@example.com / demo123
   - Submit form
   - Should redirect to dashboard

3. **Store Management**
   - Click "Add Store"
   - Fill in store details
   - Submit form
   - New store should appear in list

4. **Dashboard Navigation**
   - Click on a store card
   - Should navigate to tenant dashboard
   - All metrics should load

5. **Data Sync**
   - Click "Sync Data" button
   - Should show loading state
   - Success message on completion
   - Metrics should update

6. **Logout**
   - Click logout button
   - Should redirect to login
   - Token should be cleared

### Browser Compatibility
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

### Responsive Design
- [ ] Desktop (1920x1080)
- [ ] Laptop (1366x768)
- [ ] Tablet (768x1024)
- [ ] Mobile (375x667)

## Database Tests

### Data Integrity

```sql
-- Check multi-tenant isolation
SELECT tenant_id, COUNT(*) FROM customers GROUP BY tenant_id;
SELECT tenant_id, COUNT(*) FROM orders GROUP BY tenant_id;

-- Verify foreign key constraints
SELECT * FROM orders WHERE customer_id NOT IN (SELECT id FROM customers);

-- Check for orphaned records
SELECT * FROM order_items WHERE order_id NOT IN (SELECT id FROM orders);

-- Verify unique constraints
SELECT tenant_id, shopify_customer_id, COUNT(*) 
FROM customers 
GROUP BY tenant_id, shopify_customer_id 
HAVING COUNT(*) > 1;
```

### Performance Tests

```sql
-- Query performance with indexes
EXPLAIN ANALYZE SELECT * FROM orders WHERE tenant_id = 1 AND order_date >= NOW() - INTERVAL '30 days';

-- Check index usage
SELECT schemaname, tablename, indexname, idx_scan 
FROM pg_stat_user_indexes 
ORDER BY idx_scan DESC;
```

## Load Testing

### Using Apache Bench

```bash
# Test login endpoint
ab -n 1000 -c 10 -p login.json -T application/json http://localhost:5000/api/auth/login

# Test insights endpoint (with auth)
ab -n 1000 -c 10 -H "Authorization: Bearer TOKEN" http://localhost:5000/api/insights/1/overview
```

### Expected Performance
- Login: < 200ms average
- Insights API: < 500ms average
- Sync operation: < 30s for 1000 records

## Security Tests

### Authentication Tests
- [ ] Access protected routes without token → 401
- [ ] Access with invalid token → 401
- [ ] Access with expired token → 401
- [ ] Access other user's tenants → 404

### SQL Injection Tests
```bash
# Should be safely handled by parameterized queries
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com OR 1=1--",
    "password": "anything"
  }'
```

Expected: 401, not vulnerable

### XSS Tests
- Try injecting `<script>alert('xss')</script>` in form fields
- Should be sanitized by React

## Integration Tests

### Shopify API Integration

1. **Setup Test Store**
   - Create Shopify development store
   - Generate Admin API access token
   - Add test products, customers, orders

2. **Test Sync**
   - Add store credentials in app
   - Trigger sync
   - Verify data appears in database
   - Check data accuracy

3. **Test Webhooks**
   - Configure webhook in Shopify
   - Create test order in Shopify
   - Verify webhook received
   - Check database updated

## Automated Testing (Future)

### Unit Tests (Jest)
```javascript
// Example test structure
describe('Auth Routes', () => {
  test('POST /api/auth/register creates user', async () => {
    // Test implementation
  });
  
  test('POST /api/auth/login returns token', async () => {
    // Test implementation
  });
});
```

### Integration Tests (Supertest)
```javascript
const request = require('supertest');
const app = require('../server');

describe('Insights API', () => {
  test('GET /api/insights/:id/overview requires auth', async () => {
    const response = await request(app)
      .get('/api/insights/1/overview');
    expect(response.status).toBe(401);
  });
});
```

### E2E Tests (Cypress)
```javascript
describe('User Flow', () => {
  it('should login and view dashboard', () => {
    cy.visit('/login');
    cy.get('input[type="email"]').type('demo@example.com');
    cy.get('input[type="password"]').type('demo123');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
  });
});
```

## Test Data

### Demo Credentials
- Email: demo@example.com
- Password: demo123

### Test Shopify Store
- Domain: demo-store.myshopify.com
- Access Token: (configure in .env)

## Bug Reporting Template

```markdown
**Bug Description**
Clear description of the issue

**Steps to Reproduce**
1. Go to...
2. Click on...
3. See error

**Expected Behavior**
What should happen

**Actual Behavior**
What actually happens

**Environment**
- Browser: Chrome 120
- OS: macOS 14
- Node: v18.17.0

**Screenshots**
If applicable

**Logs**
Relevant error logs
```

## Test Coverage Goals

- [ ] Authentication: 100%
- [ ] API Routes: 90%+
- [ ] Database Operations: 90%+
- [ ] Frontend Components: 80%+
- [ ] Integration Tests: Key flows covered
- [ ] E2E Tests: Critical paths covered
