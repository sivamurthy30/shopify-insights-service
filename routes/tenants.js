const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get all tenants for logged-in user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, shop_name, shop_domain, is_active, last_sync_at, created_at FROM tenants WHERE user_id = $1',
      [req.userId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tenants' });
  }
});

// Create new tenant (onboard Shopify store)
router.post('/', authMiddleware, async (req, res) => {
  const { shop_name, shop_domain, access_token, api_key, api_secret } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO tenants (user_id, shop_name, shop_domain, access_token, api_key, api_secret) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING id, shop_name, shop_domain, is_active, created_at`,
      [req.userId, shop_name, shop_domain, access_token, api_key, api_secret]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Shop already exists' });
    }
    res.status(500).json({ error: 'Failed to create tenant' });
  }
});

// Get tenant by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, shop_name, shop_domain, is_active, last_sync_at, created_at FROM tenants WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Tenant not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tenant' });
  }
});

module.exports = router;
