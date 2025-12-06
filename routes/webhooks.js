const express = require('express');
const pool = require('../config/database');

const router = express.Router();

// Webhook endpoint for Shopify events
router.post('/shopify/:tenantId', express.raw({ type: 'application/json' }), async (req, res) => {
  const { tenantId } = req.params;
  const topic = req.headers['x-shopify-topic'];

  try {
    // Verify tenant exists
    const tenantResult = await pool.query('SELECT id FROM tenants WHERE id = $1', [tenantId]);
    
    if (tenantResult.rows.length === 0) {
      return res.status(404).json({ error: 'Tenant not found' });
    }

    const payload = JSON.parse(req.body.toString());

    // Handle different webhook topics
    switch (topic) {
      case 'customers/create':
      case 'customers/update':
        await handleCustomerWebhook(tenantId, payload);
        break;
      
      case 'orders/create':
      case 'orders/updated':
        await handleOrderWebhook(tenantId, payload);
        break;
      
      case 'products/create':
      case 'products/update':
        await handleProductWebhook(tenantId, payload);
        break;
      
      case 'carts/update':
        await handleCartEvent(tenantId, payload, 'cart_updated');
        break;
      
      case 'checkouts/create':
        await handleCartEvent(tenantId, payload, 'checkout_started');
        break;
      
      default:
        console.log(`Unhandled webhook topic: ${topic}`);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

async function handleCustomerWebhook(tenantId, customer) {
  await pool.query(
    `INSERT INTO customers (tenant_id, shopify_customer_id, email, first_name, last_name, phone, total_spent, orders_count, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
     ON CONFLICT (tenant_id, shopify_customer_id) 
     DO UPDATE SET email = $3, first_name = $4, last_name = $5, phone = $6, total_spent = $7, orders_count = $8, updated_at = NOW()`,
    [
      tenantId,
      customer.id.toString(),
      customer.email,
      customer.first_name,
      customer.last_name,
      customer.phone,
      parseFloat(customer.total_spent || 0),
      customer.orders_count || 0
    ]
  );
}

async function handleProductWebhook(tenantId, product) {
  const variant = product.variants?.[0];
  await pool.query(
    `INSERT INTO products (tenant_id, shopify_product_id, title, description, vendor, product_type, price, inventory_quantity, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
     ON CONFLICT (tenant_id, shopify_product_id) 
     DO UPDATE SET title = $3, description = $4, vendor = $5, product_type = $6, price = $7, inventory_quantity = $8, updated_at = NOW()`,
    [
      tenantId,
      product.id.toString(),
      product.title,
      product.body_html,
      product.vendor,
      product.product_type,
      variant ? parseFloat(variant.price) : 0,
      variant ? variant.inventory_quantity : 0
    ]
  );
}

async function handleOrderWebhook(tenantId, order) {
  let customerId = null;
  if (order.customer?.id) {
    const customerResult = await pool.query(
      'SELECT id FROM customers WHERE tenant_id = $1 AND shopify_customer_id = $2',
      [tenantId, order.customer.id.toString()]
    );
    if (customerResult.rows.length > 0) {
      customerId = customerResult.rows[0].id;
    }
  }

  await pool.query(
    `INSERT INTO orders (tenant_id, shopify_order_id, customer_id, order_number, total_price, subtotal_price, total_tax, currency, financial_status, fulfillment_status, order_date, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
     ON CONFLICT (tenant_id, shopify_order_id) 
     DO UPDATE SET customer_id = $3, order_number = $4, total_price = $5, subtotal_price = $6, total_tax = $7, currency = $8, financial_status = $9, fulfillment_status = $10, order_date = $11, updated_at = NOW()`,
    [
      tenantId,
      order.id.toString(),
      customerId,
      order.order_number?.toString(),
      parseFloat(order.total_price || 0),
      parseFloat(order.subtotal_price || 0),
      parseFloat(order.total_tax || 0),
      order.currency || 'USD',
      order.financial_status,
      order.fulfillment_status,
      order.created_at
    ]
  );
}

async function handleCartEvent(tenantId, data, eventType) {
  let customerId = null;
  if (data.customer?.id) {
    const customerResult = await pool.query(
      'SELECT id FROM customers WHERE tenant_id = $1 AND shopify_customer_id = $2',
      [tenantId, data.customer.id.toString()]
    );
    if (customerResult.rows.length > 0) {
      customerId = customerResult.rows[0].id;
    }
  }

  await pool.query(
    'INSERT INTO events (tenant_id, customer_id, event_type, event_data) VALUES ($1, $2, $3, $4)',
    [tenantId, customerId, eventType, JSON.stringify(data)]
  );
}

module.exports = router;
