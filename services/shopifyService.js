const axios = require('axios');
const pool = require('../config/database');

class ShopifyService {
  constructor(shopDomain, accessToken) {
    this.shopDomain = shopDomain;
    this.accessToken = accessToken;
    this.baseUrl = `https://${shopDomain}/admin/api/2024-01`;
  }

  async makeRequest(endpoint) {
    try {
      const response = await axios.get(`${this.baseUrl}${endpoint}`, {
        headers: {
          'X-Shopify-Access-Token': this.accessToken,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Shopify API Error: ${error.message}`);
      throw error;
    }
  }

  async syncCustomers(tenantId) {
    const data = await this.makeRequest('/customers.json');
    const customers = data.customers || [];

    for (const customer of customers) {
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

    return customers.length;
  }

  async syncProducts(tenantId) {
    const data = await this.makeRequest('/products.json');
    const products = data.products || [];

    for (const product of products) {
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

    return products.length;
  }

  async syncOrders(tenantId) {
    const data = await this.makeRequest('/orders.json?status=any');
    const orders = data.orders || [];

    for (const order of orders) {
      // Find customer in our DB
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

      // Insert/update order
      const orderResult = await pool.query(
        `INSERT INTO orders (tenant_id, shopify_order_id, customer_id, order_number, total_price, subtotal_price, total_tax, currency, financial_status, fulfillment_status, order_date, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
         ON CONFLICT (tenant_id, shopify_order_id) 
         DO UPDATE SET customer_id = $3, order_number = $4, total_price = $5, subtotal_price = $6, total_tax = $7, currency = $8, financial_status = $9, fulfillment_status = $10, order_date = $11, updated_at = NOW()
         RETURNING id`,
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

      const orderId = orderResult.rows[0].id;

      // Delete existing order items and re-insert
      await pool.query('DELETE FROM order_items WHERE order_id = $1', [orderId]);

      for (const item of order.line_items || []) {
        let productId = null;
        if (item.product_id) {
          const productResult = await pool.query(
            'SELECT id FROM products WHERE tenant_id = $1 AND shopify_product_id = $2',
            [tenantId, item.product_id.toString()]
          );
          if (productResult.rows.length > 0) {
            productId = productResult.rows[0].id;
          }
        }

        await pool.query(
          `INSERT INTO order_items (order_id, product_id, shopify_product_id, title, quantity, price)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            orderId,
            productId,
            item.product_id?.toString(),
            item.title,
            item.quantity,
            parseFloat(item.price || 0)
          ]
        );
      }
    }

    return orders.length;
  }

  async syncAll(tenantId) {
    const results = {
      customers: await this.syncCustomers(tenantId),
      products: await this.syncProducts(tenantId),
      orders: await this.syncOrders(tenantId)
    };

    // Update last sync time
    await pool.query('UPDATE tenants SET last_sync_at = NOW() WHERE id = $1', [tenantId]);

    return results;
  }
}

module.exports = ShopifyService;
