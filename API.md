# API Documentation

Base URL: `http://localhost:5000` (development) or your deployed URL

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

---

## Auth Endpoints

### Register User
Create a new user account.

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response:** `201 Created`
```json
{
  "user": {
    "id": 1,
    "email": "john@example.com",
    "name": "John Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors:**
- `400` - Email already exists
- `500` - Registration failed

---

### Login
Authenticate and receive JWT token.

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response:** `200 OK`
```json
{
  "user": {
    "id": 1,
    "email": "john@example.com",
    "name": "John Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors:**
- `401` - Invalid credentials
- `500` - Login failed

---

## Tenant Endpoints

### Get All Tenants
Retrieve all Shopify stores for the authenticated user.

**Endpoint:** `GET /api/tenants`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "shop_name": "My Store",
    "shop_domain": "mystore.myshopify.com",
    "is_active": true,
    "last_sync_at": "2024-01-15T10:30:00Z",
    "created_at": "2024-01-01T00:00:00Z"
  }
]
```

---

### Create Tenant
Add a new Shopify store.

**Endpoint:** `POST /api/tenants`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "shop_name": "My Store",
  "shop_domain": "mystore.myshopify.com",
  "access_token": "shpat_xxxxxxxxxxxxx",
  "api_key": "optional_api_key",
  "api_secret": "optional_api_secret"
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "shop_name": "My Store",
  "shop_domain": "mystore.myshopify.com",
  "is_active": true,
  "created_at": "2024-01-15T10:30:00Z"
}
```

**Errors:**
- `400` - Shop already exists
- `401` - Unauthorized
- `500` - Failed to create tenant

---

### Get Tenant by ID
Retrieve details of a specific store.

**Endpoint:** `GET /api/tenants/:id`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "id": 1,
  "shop_name": "My Store",
  "shop_domain": "mystore.myshopify.com",
  "is_active": true,
  "last_sync_at": "2024-01-15T10:30:00Z",
  "created_at": "2024-01-01T00:00:00Z"
}
```

**Errors:**
- `404` - Tenant not found
- `401` - Unauthorized

---

## Sync Endpoints

### Trigger Manual Sync
Manually sync data from Shopify for a specific store.

**Endpoint:** `POST /api/sync/:tenantId`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "message": "Sync completed successfully",
  "results": {
    "customers": 150,
    "products": 45,
    "orders": 320
  }
}
```

**Errors:**
- `400` - No access token configured
- `404` - Tenant not found
- `500` - Sync failed

---

## Insights Endpoints

### Dashboard Overview
Get summary metrics for a store.

**Endpoint:** `GET /api/insights/:tenantId/overview`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "total_customers": 150,
  "total_orders": 320,
  "total_revenue": 45678.90,
  "total_products": 45,
  "avg_order_value": 142.75
}
```

---

### Orders by Date
Get orders grouped by date with optional filtering.

**Endpoint:** `GET /api/insights/:tenantId/orders-by-date`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `start_date` (optional): ISO date string (e.g., "2024-01-01")
- `end_date` (optional): ISO date string (e.g., "2024-01-31")

**Example:** `GET /api/insights/1/orders-by-date?start_date=2024-01-01&end_date=2024-01-31`

**Response:** `200 OK`
```json
[
  {
    "date": "2024-01-15",
    "order_count": 12,
    "revenue": 1234.56
  },
  {
    "date": "2024-01-14",
    "order_count": 8,
    "revenue": 987.65
  }
]
```

---

### Top Customers
Get top 5 customers by total spend.

**Endpoint:** `GET /api/insights/:tenantId/top-customers`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "email": "john@example.com",
    "name": "John Doe",
    "total_spent": 2500.00,
    "orders_count": 15
  },
  {
    "id": 2,
    "email": "jane@example.com",
    "name": "Jane Smith",
    "total_spent": 1890.50,
    "orders_count": 12
  }
]
```

---

### Revenue Trend
Get daily revenue for the last 30 days.

**Endpoint:** `GET /api/insights/:tenantId/revenue-trend`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
[
  {
    "date": "2024-01-15",
    "revenue": 1234.56,
    "order_count": 12
  },
  {
    "date": "2024-01-14",
    "revenue": 987.65,
    "order_count": 8
  }
]
```

---

### Product Performance
Get top 10 products by revenue.

**Endpoint:** `GET /api/insights/:tenantId/product-performance`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
[
  {
    "title": "Premium T-Shirt",
    "times_sold": 45,
    "total_quantity": 67,
    "total_revenue": 2010.00
  },
  {
    "title": "Wireless Headphones",
    "times_sold": 32,
    "total_quantity": 35,
    "total_revenue": 2799.68
  }
]
```

---

## Webhook Endpoints

### Shopify Webhook Receiver
Receive and process Shopify webhooks.

**Endpoint:** `POST /webhooks/shopify/:tenantId`

**Headers:**
- `Content-Type: application/json`
- `X-Shopify-Topic: <webhook-topic>`

**Supported Topics:**
- `customers/create`
- `customers/update`
- `orders/create`
- `orders/updated`
- `products/create`
- `products/update`
- `carts/update`
- `checkouts/create`

**Request Body:** (varies by topic, see Shopify webhook documentation)

**Response:** `200 OK`
```json
{
  "received": true
}
```

**Errors:**
- `404` - Tenant not found
- `500` - Webhook processing failed

---

## Health Check

### Server Health
Check if the server is running.

**Endpoint:** `GET /health`

**Response:** `200 OK`
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Validation error message"
}
```

### 401 Unauthorized
```json
{
  "error": "No token provided"
}
```
or
```json
{
  "error": "Invalid token"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Error message",
  "details": "Additional error details"
}
```

---

## Rate Limiting

Currently, there are no rate limits implemented. In production, consider:
- 100 requests per minute per user
- 1000 requests per hour per user
- Webhook endpoints: 10 requests per second

---

## Pagination

Currently, all list endpoints return all results. For production, implement pagination:

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

**Response Headers:**
- `X-Total-Count`: Total number of items
- `X-Page`: Current page
- `X-Per-Page`: Items per page

---

## CORS

CORS is enabled for all origins in development. In production, configure specific origins:

```javascript
app.use(cors({
  origin: ['https://your-frontend.vercel.app'],
  credentials: true
}));
```

---

## Authentication Flow

1. **Register/Login** → Receive JWT token
2. **Store token** in localStorage/sessionStorage
3. **Include token** in Authorization header for all protected requests
4. **Token expires** after 7 days
5. **Refresh** by logging in again

---

## Example Usage (JavaScript)

```javascript
// Login
const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'demo@example.com',
    password: 'demo123'
  })
});
const { token } = await loginResponse.json();

// Get tenants
const tenantsResponse = await fetch('http://localhost:5000/api/tenants', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const tenants = await tenantsResponse.json();

// Get insights
const insightsResponse = await fetch(`http://localhost:5000/api/insights/${tenants[0].id}/overview`, {
  headers: { 'Authorization': `Bearer ${token}` }
});
const insights = await insightsResponse.json();
```

---

## Example Usage (cURL)

```bash
# Login
TOKEN=$(curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"demo123"}' \
  | jq -r '.token')

# Get tenants
curl http://localhost:5000/api/tenants \
  -H "Authorization: Bearer $TOKEN"

# Trigger sync
curl -X POST http://localhost:5000/api/sync/1 \
  -H "Authorization: Bearer $TOKEN"

# Get insights
curl http://localhost:5000/api/insights/1/overview \
  -H "Authorization: Bearer $TOKEN"
```

---

## Postman Collection

Import this collection to test all endpoints:

1. Create new collection in Postman
2. Add environment variable `baseUrl` = `http://localhost:5000`
3. Add environment variable `token` (will be set after login)
4. Import endpoints from this documentation

---

## WebSocket Support (Future)

For real-time updates, consider implementing WebSocket:

```javascript
const socket = io('http://localhost:5000', {
  auth: { token: yourJwtToken }
});

socket.on('sync:complete', (data) => {
  console.log('Sync completed:', data);
});

socket.on('order:created', (order) => {
  console.log('New order:', order);
});
```
