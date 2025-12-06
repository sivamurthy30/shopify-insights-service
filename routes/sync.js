const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const ShopifyService = require('../services/shopifyService');

const router = express.Router();

// Trigger manual sync for a tenant
router.post('/:tenantId', authMiddleware, async (req, res) => {
  const { tenantId } = req.params;

  try {
    // Verify tenant belongs to user
    const tenantResult = await pool.query(
      'SELECT shop_domain, access_token FROM tenants WHERE id = $1 AND user_id = $2',
      [tenantId, req.userId]
    );

    if (tenantResult.rows.length === 0) {
      return res.status(404).json({ error: 'Tenant not found' });
    }

    const { shop_domain, access_token } = tenantResult.rows[0];

    if (!access_token) {
      return res.status(400).json({ error: 'No access token configured for this tenant' });
    }

    const shopifyService = new ShopifyService(shop_domain, access_token);
    const results = await shopifyService.syncAll(tenantId);

    res.json({
      message: 'Sync completed successfully',
      results
    });
  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({ error: 'Sync failed', details: error.message });
  }
});

module.exports = router;
