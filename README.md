# Shopify Data Ingestion & Insights Service

A multi-tenant Shopify data ingestion and analytics platform built for the Xeno FDE Internship Assignment 2025.

## 🚀 Features

- **Multi-tenant Architecture**: Isolated data storage per Shopify store using tenant identifiers
- **Email Authentication**: Secure user registration and login with JWT tokens
- **Shopify Integration**: Sync customers, orders, and products via Shopify Admin API
- **Real-time Webhooks**: Support for Shopify webhooks (orders, customers, products, cart events)
- **Analytics Dashboard**: Visualize key metrics with interactive charts
- **Automated Sync**: Scheduled data synchronization every 6 hours
- **RESTful API**: Clean API design with proper error handling

## 📊 Dashboard Metrics

- Total customers, orders, revenue, and products
- Average order value
- Revenue trend (last 30 days)
- Top 5 customers by spend
- Top products by revenue
- Orders by date with filtering

## 🛠 Tech Stack

**Backend:**
- Node.js + Express.js
- PostgreSQL (with pg driver)
- JWT for authentication
- Axios for Shopify API calls
- Node-cron for scheduled tasks

**Frontend:**
- React.js
- React Router for navigation
- Recharts for data visualization
- Axios for API calls

## 📁 Project Structure

```
├── config/
│   └── database.js          # PostgreSQL connection
├── middleware/
│   └── auth.js              # JWT authentication middleware
├── routes/
│   ├── auth.js              # Login/register endpoints
│   ├── tenants.js           # Tenant management
│   ├── sync.js              # Manual sync trigger
│   ├── insights.js          # Analytics endpoints
│   └── webhooks.js          # Shopify webhook handlers
├── services/
│   └── shopifyService.js    # Shopify API integration
├── scripts/
│   ├── migrate.js           # Database schema setup
│   └── seed.js              # Demo data seeding
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   ├── TenantList.js
│   │   │   └── TenantDashboard.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── server.js                # Express server entry point
└── package.json
```

## 🗄 Database Schema

**Users**: Authentication and user management
**Tenants**: Shopify store configurations (multi-tenant)
**Customers**: Customer data per tenant
**Products**: Product catalog per tenant
**Orders**: Order history per tenant
**Order Items**: Line items for each order
**Events**: Custom events (cart abandoned, checkout started)

## 🔧 Setup Instructions

### Prerequisites
- Node.js (v16+)
- PostgreSQL (v12+)
- Shopify development store

### Quick Start (Automated)

```bash
# Run the setup script (macOS/Linux)
./setup.sh

# Start both backend and frontend
./dev.sh
```

### Manual Setup

#### 1. Clone and Install

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 2. Database Setup

```bash
# Create PostgreSQL database
createdb shopify_insights

# Run migrations
npm run migrate

# (Optional) Seed demo data
npm run seed
```

### 3. Environment Variables

Create a `.env` file in the root:

```env
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/shopify_insights
JWT_SECRET=your-secret-key-change-in-production
NODE_ENV=development
```

### 4. Run the Application

```bash
# Start backend (from root)
npm run dev

# Start frontend (in another terminal)
cd client
npm start
```

The backend runs on `http://localhost:5000` and frontend on `http://localhost:3000`.

## 🔐 Demo Credentials

After running `npm run seed`:
- Email: `demo@example.com`
- Password: `demo123`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Tenants
- `GET /api/tenants` - List user's stores
- `POST /api/tenants` - Add new store
- `GET /api/tenants/:id` - Get store details

### Sync
- `POST /api/sync/:tenantId` - Trigger manual sync

### Insights
- `GET /api/insights/:tenantId/overview` - Dashboard overview
- `GET /api/insights/:tenantId/orders-by-date` - Orders with date filtering
- `GET /api/insights/:tenantId/top-customers` - Top 5 customers
- `GET /api/insights/:tenantId/revenue-trend` - 30-day revenue trend
- `GET /api/insights/:tenantId/product-performance` - Product analytics

### Webhooks
- `POST /webhooks/shopify/:tenantId` - Shopify webhook receiver

## 🔗 Shopify Integration

### Getting Shopify Credentials

1. Create a Shopify development store at https://partners.shopify.com
2. Create a custom app in your store
3. Configure Admin API scopes: `read_customers`, `read_orders`, `read_products`
4. Get your Admin API access token
5. Add store in the dashboard with credentials

### Webhook Setup

Configure webhooks in Shopify Admin to point to:
```
https://your-domain.com/webhooks/shopify/:tenantId
```

Supported topics:
- `customers/create`, `customers/update`
- `orders/create`, `orders/updated`
- `products/create`, `products/update`
- `checkouts/create` (checkout started)

## 🚀 Deployment

### Backend (Render/Railway/Heroku)

```bash
# Set environment variables
DATABASE_URL=<your-postgres-url>
JWT_SECRET=<random-secret>
NODE_ENV=production

# Deploy
git push heroku main
```

### Frontend (Vercel/Netlify)

```bash
cd client
npm run build

# Deploy build folder
```

## 🏗 Architecture

```
┌─────────────┐
│   Shopify   │
│   Store     │
└──────┬──────┘
       │ API / Webhooks
       ▼
┌─────────────────────────────┐
│   Express.js Backend        │
│  ┌─────────────────────┐   │
│  │  Auth Middleware    │   │
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │  Shopify Service    │   │
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │  Scheduled Sync     │   │
│  └─────────────────────┘   │
└──────────┬──────────────────┘
           │
           ▼
    ┌──────────────┐
    │  PostgreSQL  │
    │  (Multi-     │
    │   tenant)    │
    └──────────────┘
           ▲
           │
    ┌──────────────┐
    │  React.js    │
    │  Dashboard   │
    └──────────────┘
```

## 🎯 Key Design Decisions

1. **Multi-tenancy**: Used `tenant_id` foreign key in all data tables for isolation
2. **Scheduled Sync**: Node-cron runs every 6 hours to keep data fresh
3. **Webhook Support**: Real-time updates via Shopify webhooks
4. **JWT Auth**: Stateless authentication for scalability
5. **Normalized Schema**: Separate tables for orders and order items
6. **Indexes**: Added on tenant_id and order_date for query performance

## 📝 Assumptions

- Each user can manage multiple Shopify stores
- Shopify API credentials are stored securely (consider encryption in production)
- Currency is USD by default
- Sync conflicts are resolved by "last write wins"
- Demo data uses mock Shopify IDs

## 🔮 Next Steps for Production

1. **Security**:
   - Encrypt access tokens at rest
   - Add rate limiting
   - Implement HMAC verification for webhooks
   - Add CORS whitelist

2. **Scalability**:
   - Add Redis for caching
   - Use RabbitMQ for async webhook processing
   - Implement database connection pooling
   - Add horizontal scaling with load balancer

3. **Features**:
   - Export data to CSV/Excel
   - Email reports
   - Custom date range filtering
   - More advanced analytics (cohort analysis, LTV)
   - Inventory alerts

4. **Monitoring**:
   - Add logging (Winston/Pino)
   - Error tracking (Sentry)
   - Performance monitoring (New Relic)
   - Database query optimization

5. **Testing**:
   - Unit tests (Jest)
   - Integration tests
   - E2E tests (Cypress)

## 📚 Additional Documentation

- **[ARCHITECTURE.md](ARCHITECTURE.md)** - System architecture and data flows
- **[DOCUMENTATION.md](DOCUMENTATION.md)** - Technical deep dive
- **[API.md](API.md)** - Complete API reference
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Deployment guide
- **[TESTING.md](TESTING.md)** - Testing strategies
- **[FEATURES.md](FEATURES.md)** - Feature list and roadmap
- **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - Common commands
- **[SUBMISSION_CHECKLIST.md](SUBMISSION_CHECKLIST.md)** - Submission guide
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Project overview

## 🚀 Quick Start

```bash
# Automated setup (recommended)
./setup.sh

# Start development servers
./dev.sh

# Or manually
npm run dev              # Backend
cd client && npm start   # Frontend
```

## 📄 License

MIT

## 👤 Author

Built for Xeno FDE Internship Assignment 2025

---

**Status**: ✅ Ready for Deployment & Demo

**Demo Credentials**: demo@example.com / demo123
