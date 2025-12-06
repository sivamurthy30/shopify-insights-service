const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const tenantRoutes = require('./routes/tenants');
const syncRoutes = require('./routes/sync');
const insightsRoutes = require('./routes/insights');
const webhookRoutes = require('./routes/webhooks');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use('/webhooks', webhookRoutes); // Raw body for webhooks
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/sync', syncRoutes);
app.use('/api/insights', insightsRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Scheduled sync (runs every 6 hours)
cron.schedule('0 */6 * * *', async () => {
  console.log('Running scheduled sync...');
  const pool = require('./config/database');
  const ShopifyService = require('./services/shopifyService');

  try {
    const result = await pool.query('SELECT id, shop_domain, access_token FROM tenants WHERE is_active = true AND access_token IS NOT NULL');
    
    for (const tenant of result.rows) {
      try {
        const shopifyService = new ShopifyService(tenant.shop_domain, tenant.access_token);
        await shopifyService.syncAll(tenant.id);
        console.log(`✅ Synced tenant ${tenant.id}`);
      } catch (error) {
        console.error(`❌ Failed to sync tenant ${tenant.id}:`, error.message);
      }
    }
  } catch (error) {
    console.error('Scheduled sync error:', error);
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
