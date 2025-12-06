const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get dashboard overview for a tenant
router.get('/:tenantId/overview', authMiddleware, async (req, res) => {
  const { tenantId } = req.params;

  try {
    // Verify tenant belongs to user
    const tenantCheck = await pool.query(
      'SELECT id FROM tenants WHERE id = $1 AND user_id = $2',
      [tenantId, req.userId]
    );

    if (tenantCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Tenant not found' });
    }

    // Total customers
    const customersResult = await pool.query(
      'SELECT COUNT(*) as total FROM customers WHERE tenant_id = $1',
      [tenantId]
    );

    // Total orders and revenue
    const ordersResult = await pool.query(
      'SELECT COUNT(*) as total, COALESCE(SUM(total_price), 0) as revenue FROM orders WHERE tenant_id = $1',
      [tenantId]
    );

    // Total products
    const productsResult = await pool.query(
      'SELECT COUNT(*) as total FROM products WHERE tenant_id = $1',
      [tenantId]
    );

    // Average order value
    const avgOrderResult = await pool.query(
      'SELECT COALESCE(AVG(total_price), 0) as avg_order_value FROM orders WHERE tenant_id = $1',
      [tenantId]
    );

    res.json({
      total_customers: parseInt(customersResult.rows[0].total),
      total_orders: parseInt(ordersResult.rows[0].total),
      total_revenue: parseFloat(ordersResult.rows[0].revenue),
      total_products: parseInt(productsResult.rows[0].total),
      avg_order_value: parseFloat(avgOrderResult.rows[0].avg_order_value)
    });
  } catch (error) {
    console.error('Overview error:', error);
    res.status(500).json({ error: 'Failed to fetch overview' });
  }
});

// Get orders by date with filtering
router.get('/:tenantId/orders-by-date', authMiddleware, async (req, res) => {
  const { tenantId } = req.params;
  const { start_date, end_date } = req.query;

  try {
    const tenantCheck = await pool.query(
      'SELECT id FROM tenants WHERE id = $1 AND user_id = $2',
      [tenantId, req.userId]
    );

    if (tenantCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Tenant not found' });
    }

    let query = `
      SELECT DATE(order_date) as date, COUNT(*) as order_count, SUM(total_price) as revenue
      FROM orders
      WHERE tenant_id = $1
    `;
    const params = [tenantId];

    if (start_date) {
      params.push(start_date);
      query += ` AND order_date >= $${params.length}`;
    }

    if (end_date) {
      params.push(end_date);
      query += ` AND order_date <= $${params.length}`;
    }

    query += ' GROUP BY DATE(order_date) ORDER BY date DESC';

    const result = await pool.query(query, params);

    res.json(result.rows.map(row => ({
      date: row.date,
      order_count: parseInt(row.order_count),
      revenue: parseFloat(row.revenue)
    })));
  } catch (error) {
    console.error('Orders by date error:', error);
    res.status(500).json({ error: 'Failed to fetch orders by date' });
  }
});

// Get top 5 customers by spend
router.get('/:tenantId/top-customers', authMiddleware, async (req, res) => {
  const { tenantId } = req.params;

  try {
    const tenantCheck = await pool.query(
      'SELECT id FROM tenants WHERE id = $1 AND user_id = $2',
      [tenantId, req.userId]
    );

    if (tenantCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Tenant not found' });
    }

    const result = await pool.query(
      `SELECT 
        c.id,
        c.email,
        c.first_name,
        c.last_name,
        c.total_spent,
        c.orders_count
      FROM customers c
      WHERE c.tenant_id = $1
      ORDER BY c.total_spent DESC
      LIMIT 5`,
      [tenantId]
    );

    res.json(result.rows.map(row => ({
      id: row.id,
      email: row.email,
      name: `${row.first_name || ''} ${row.last_name || ''}`.trim() || 'N/A',
      total_spent: parseFloat(row.total_spent),
      orders_count: row.orders_count
    })));
  } catch (error) {
    console.error('Top customers error:', error);
    res.status(500).json({ error: 'Failed to fetch top customers' });
  }
});

// Get revenue trend (last 30 days)
router.get('/:tenantId/revenue-trend', authMiddleware, async (req, res) => {
  const { tenantId } = req.params;

  try {
    const tenantCheck = await pool.query(
      'SELECT id FROM tenants WHERE id = $1 AND user_id = $2',
      [tenantId, req.userId]
    );

    if (tenantCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Tenant not found' });
    }

    const result = await pool.query(
      `SELECT 
        DATE(order_date) as date,
        SUM(total_price) as revenue,
        COUNT(*) as order_count
      FROM orders
      WHERE tenant_id = $1 AND order_date >= NOW() - INTERVAL '30 days'
      GROUP BY DATE(order_date)
      ORDER BY date ASC`,
      [tenantId]
    );

    res.json(result.rows.map(row => ({
      date: row.date,
      revenue: parseFloat(row.revenue),
      order_count: parseInt(row.order_count)
    })));
  } catch (error) {
    console.error('Revenue trend error:', error);
    res.status(500).json({ error: 'Failed to fetch revenue trend' });
  }
});

// Get product performance
router.get('/:tenantId/product-performance', authMiddleware, async (req, res) => {
  const { tenantId } = req.params;

  try {
    const tenantCheck = await pool.query(
      'SELECT id FROM tenants WHERE id = $1 AND user_id = $2',
      [tenantId, req.userId]
    );

    if (tenantCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Tenant not found' });
    }

    const result = await pool.query(
      `SELECT 
        p.title,
        COUNT(oi.id) as times_sold,
        SUM(oi.quantity) as total_quantity,
        SUM(oi.quantity * oi.price) as total_revenue
      FROM products p
      LEFT JOIN order_items oi ON p.id = oi.product_id
      WHERE p.tenant_id = $1
      GROUP BY p.id, p.title
      ORDER BY total_revenue DESC NULLS LAST
      LIMIT 10`,
      [tenantId]
    );

    res.json(result.rows.map(row => ({
      title: row.title,
      times_sold: parseInt(row.times_sold || 0),
      total_quantity: parseInt(row.total_quantity || 0),
      total_revenue: parseFloat(row.total_revenue || 0)
    })));
  } catch (error) {
    console.error('Product performance error:', error);
    res.status(500).json({ error: 'Failed to fetch product performance' });
  }
});

module.exports = router;
