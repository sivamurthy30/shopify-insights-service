# Technical Documentation

## Architecture Overview

### System Components

1. **Frontend (React.js)**
   - User authentication interface
   - Multi-tenant store management
   - Interactive analytics dashboard
   - Real-time data visualization

2. **Backend (Node.js/Express)**
   - RESTful API server
   - JWT-based authentication
   - Shopify API integration
   - Webhook processing
   - Scheduled data synchronization

3. **Database (PostgreSQL)**
   - Multi-tenant data storage
   - Relational schema with proper indexing
   - ACID compliance for data integrity

4. **External Services**
   - Shopify Admin API (REST)
   - Shopify Webhooks

## Data Flow

### Initial Sync Flow
```
User triggers sync → Backend validates tenant → Shopify API calls →
Parse response → Upsert to database → Update last_sync_at
```

### Webhook Flow
```
Shopify event → POST to webhook endpoint → Validate tenant →
Parse payload → Update database → Return 200 OK
```

### Dashboard Query Flow
```
User requests insights → Backend validates JWT → Query database with tenant_id →
Aggregate data → Return JSON → Frontend renders charts
```

## Database Schema Details

### Multi-Tenancy Strategy
- **Approach**: Shared database with tenant identifier
- **Isolation**: All queries filtered by `tenant_id`
- **Benefits**: Cost-effective, easier maintenance
- **Trade-offs**: Requires careful query filtering

### Key Tables

**users**
- Primary authentication table
- One user can manage multiple tenants

**tenants**
- Stores Shopify credentials per store
- Links to user via `user_id`
- Tracks sync status

**customers**
- Unique constraint: `(tenant_id, shopify_customer_id)`
- Denormalized `total_spent` for performance

**orders**
- Links to customer via foreign key
- Stores financial and fulfillment status
- Indexed on `order_date` for time-series queries

**order_items**
- Line items for each order
- Links to both order and product

**products**
- Product catalog per tenant
- Tracks inventory levels

**events**
- Flexible JSONB storage for custom events
- Supports cart abandonment, checkout tracking

## API Design

### Authentication Flow
1. User registers/logs in
2. Server generates JWT with `userId`
3. Client stores token in localStorage
4. Token sent in `Authorization: Bearer <token>` header
5. Middleware validates and extracts `userId`

### Error Handling
- 400: Bad request (validation errors)
- 401: Unauthorized (invalid/missing token)
- 404: Resource not found
- 500: Internal server error

### Response Format
```json
{
  "data": {},
  "error": "Error message if any"
}
```

## Shopify Integration

### API Version
Using Shopify Admin API 2024-01

### Required Scopes
- `read_customers`
- `read_orders`
- `read_products`

### Rate Limiting
Shopify has rate limits (2 requests/second for REST API). In production:
- Implement exponential backoff
- Use GraphQL API for better performance
- Cache frequently accessed data

### Webhook Security
In production, verify webhooks using HMAC:
```javascript
const crypto = require('crypto');
const hmac = crypto.createHmac('sha256', webhookSecret);
hmac.update(requestBody);
const digest = hmac.digest('base64');
// Compare with X-Shopify-Hmac-SHA256 header
```

## Performance Optimizations

### Database
- Indexes on `tenant_id` for all tenant-scoped queries
- Index on `order_date` for time-series analytics
- Connection pooling via pg Pool

### Caching Strategy (Future)
- Redis for frequently accessed metrics
- Cache invalidation on webhook events
- TTL-based expiration

### Query Optimization
- Use aggregations in SQL rather than application code
- Limit result sets appropriately
- Use prepared statements to prevent SQL injection

## Security Considerations

### Current Implementation
- Passwords hashed with bcrypt (10 rounds)
- JWT tokens with 7-day expiration
- SQL injection prevention via parameterized queries
- CORS enabled for frontend origin

### Production Enhancements
1. **Secrets Management**
   - Use environment variables
   - Consider AWS Secrets Manager or HashiCorp Vault
   - Encrypt access tokens at rest

2. **API Security**
   - Rate limiting per user/IP
   - Request size limits
   - Input validation and sanitization

3. **Webhook Security**
   - HMAC verification
   - IP whitelist for Shopify IPs
   - Replay attack prevention

4. **Database Security**
   - Principle of least privilege
   - SSL connections
   - Regular backups

## Scalability Considerations

### Horizontal Scaling
- Stateless backend (JWT auth)
- Load balancer distribution
- Database connection pooling

### Async Processing
- Use message queue (RabbitMQ/Redis) for webhooks
- Background workers for heavy sync operations
- Separate sync service from API service

### Database Scaling
- Read replicas for analytics queries
- Partitioning by tenant_id for large datasets
- Consider sharding for massive scale

## Monitoring & Observability

### Metrics to Track
- API response times
- Database query performance
- Sync success/failure rates
- Webhook processing latency
- Active users and tenants

### Logging Strategy
- Structured logging (JSON format)
- Log levels: ERROR, WARN, INFO, DEBUG
- Correlation IDs for request tracing

### Alerting
- Failed syncs
- High error rates
- Database connection issues
- Webhook processing failures

## Testing Strategy

### Unit Tests
- Service layer logic
- Utility functions
- Data transformations

### Integration Tests
- API endpoints
- Database operations
- Shopify API mocking

### E2E Tests
- User registration/login flow
- Store onboarding
- Data sync process
- Dashboard rendering

## Deployment Strategy

### Environment Setup
- Development: Local PostgreSQL
- Staging: Managed PostgreSQL (Render/Railway)
- Production: High-availability PostgreSQL cluster

### CI/CD Pipeline
1. Run tests
2. Build frontend
3. Deploy backend to Render/Railway
4. Deploy frontend to Vercel
5. Run smoke tests

### Database Migrations
- Version-controlled migration scripts
- Rollback capability
- Zero-downtime migrations

## Known Limitations

1. **Sync Performance**: Full sync can be slow for large stores
   - Solution: Implement incremental sync with timestamps

2. **No Real-time Updates**: Dashboard requires manual refresh
   - Solution: WebSocket for live updates

3. **Single Region**: No multi-region support
   - Solution: Deploy to multiple regions with geo-routing

4. **Limited Analytics**: Basic metrics only
   - Solution: Add advanced analytics (cohorts, funnels, retention)

## Future Enhancements

1. **Advanced Analytics**
   - Customer lifetime value (LTV)
   - Cohort analysis
   - Churn prediction
   - Product recommendations

2. **Integrations**
   - Email marketing (Mailchimp, SendGrid)
   - CRM systems (Salesforce, HubSpot)
   - Payment gateways

3. **Automation**
   - Automated email campaigns
   - Inventory alerts
   - Abandoned cart recovery

4. **Mobile App**
   - React Native mobile dashboard
   - Push notifications

5. **AI/ML Features**
   - Sales forecasting
   - Anomaly detection
   - Customer segmentation
