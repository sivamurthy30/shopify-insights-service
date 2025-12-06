const pool = require('../config/database');
const bcrypt = require('bcryptjs');

const seedData = async () => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Create demo user
    const hashedPassword = await bcrypt.hash('demo123', 10);
    const userResult = await client.query(
      'INSERT INTO users (email, password_hash, name) VALUES ($1, $2, $3) RETURNING id',
      ['demo@example.com', hashedPassword, 'Demo User']
    );
    const userId = userResult.rows[0].id;

    // Create demo tenant
    const tenantResult = await client.query(
      `INSERT INTO tenants (user_id, shop_name, shop_domain, is_active) 
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [userId, 'Demo Store', 'demo-store.myshopify.com', true]
    );
    const tenantId = tenantResult.rows[0].id;

    // Create demo customers
    const customers = [
      ['1001', 'john@example.com', 'John', 'Doe', '+1234567890', 1250.50, 5],
      ['1002', 'jane@example.com', 'Jane', 'Smith', '+1234567891', 890.25, 3],
      ['1003', 'bob@example.com', 'Bob', 'Johnson', '+1234567892', 2100.00, 8],
      ['1004', 'alice@example.com', 'Alice', 'Williams', '+1234567893', 450.75, 2],
      ['1005', 'charlie@example.com', 'Charlie', 'Brown', '+1234567894', 1680.30, 6]
    ];

    for (const customer of customers) {
      await client.query(
        `INSERT INTO customers (tenant_id, shopify_customer_id, email, first_name, last_name, phone, total_spent, orders_count)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [tenantId, ...customer]
      );
    }

    // Create demo products
    const products = [
      ['2001', 'Premium T-Shirt', 'High quality cotton t-shirt', 'Fashion Co', 'Apparel', 29.99, 150],
      ['2002', 'Wireless Headphones', 'Bluetooth 5.0 headphones', 'Tech Brand', 'Electronics', 79.99, 75],
      ['2003', 'Coffee Mug', 'Ceramic coffee mug 12oz', 'Home Goods', 'Kitchen', 12.99, 200],
      ['2004', 'Laptop Bag', 'Durable laptop backpack', 'Travel Co', 'Accessories', 49.99, 50],
      ['2005', 'Water Bottle', 'Stainless steel 32oz', 'Eco Brand', 'Sports', 24.99, 120]
    ];

    for (const product of products) {
      await client.query(
        `INSERT INTO products (tenant_id, shopify_product_id, title, description, vendor, product_type, price, inventory_quantity)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [tenantId, ...product]
      );
    }

    // Create demo orders
    const customerIds = await client.query('SELECT id FROM customers WHERE tenant_id = $1', [tenantId]);
    const productIds = await client.query('SELECT id, price FROM products WHERE tenant_id = $1', [tenantId]);

    for (let i = 0; i < 20; i++) {
      const customerId = customerIds.rows[Math.floor(Math.random() * customerIds.rows.length)].id;
      const orderDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
      const totalPrice = (Math.random() * 200 + 50).toFixed(2);

      const orderResult = await client.query(
        `INSERT INTO orders (tenant_id, shopify_order_id, customer_id, order_number, total_price, subtotal_price, total_tax, currency, financial_status, fulfillment_status, order_date)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`,
        [tenantId, `3${1000 + i}`, customerId, `#${1000 + i}`, totalPrice, (totalPrice * 0.9).toFixed(2), (totalPrice * 0.1).toFixed(2), 'USD', 'paid', 'fulfilled', orderDate]
      );

      const orderId = orderResult.rows[0].id;
      const numItems = Math.floor(Math.random() * 3) + 1;

      for (let j = 0; j < numItems; j++) {
        const product = productIds.rows[Math.floor(Math.random() * productIds.rows.length)];
        const quantity = Math.floor(Math.random() * 3) + 1;

        await client.query(
          `INSERT INTO order_items (order_id, product_id, shopify_product_id, title, quantity, price)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [orderId, product.id, `2${product.id}`, `Product ${product.id}`, quantity, product.price]
        );
      }
    }

    await client.query('COMMIT');
    console.log('✅ Demo data seeded successfully!');
    console.log('📧 Demo login: demo@example.com / demo123');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error seeding data:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
};

seedData();
