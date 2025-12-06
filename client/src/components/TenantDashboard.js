import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function TenantDashboard({ token }) {
  const { tenantId } = useParams();
  const [overview, setOverview] = useState(null);
  const [revenueTrend, setRevenueTrend] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);
  const [productPerformance, setProductPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [overviewRes, trendRes, customersRes, productsRes] = await Promise.all([
        axios.get(`/api/insights/${tenantId}/overview`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`/api/insights/${tenantId}/revenue-trend`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`/api/insights/${tenantId}/top-customers`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`/api/insights/${tenantId}/product-performance`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setOverview(overviewRes.data);
      setRevenueTrend(trendRes.data);
      setTopCustomers(customersRes.data);
      setProductPerformance(productsRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await axios.post(`/api/sync/${tenantId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Sync completed successfully!');
      fetchData();
    } catch (error) {
      alert('Sync failed: ' + (error.response?.data?.error || error.message));
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <Link to="/dashboard" style={{ color: '#667eea', textDecoration: 'none' }}>← Back to Stores</Link>
        <button onClick={handleSync} className="sync-btn" disabled={syncing}>
          {syncing ? 'Syncing...' : 'Sync Now'}
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Customers</h3>
          <div className="value">{overview?.total_customers || 0}</div>
        </div>
        <div className="stat-card">
          <h3>Total Orders</h3>
          <div className="value">{overview?.total_orders || 0}</div>
        </div>
        <div className="stat-card">
          <h3>Total Revenue</h3>
          <div className="value">${(overview?.total_revenue || 0).toFixed(2)}</div>
        </div>
        <div className="stat-card">
          <h3>Avg Order Value</h3>
          <div className="value">${(overview?.avg_order_value || 0).toFixed(2)}</div>
        </div>
        <div className="stat-card">
          <h3>Total Products</h3>
          <div className="value">{overview?.total_products || 0}</div>
        </div>
      </div>

      <div className="chart-container">
        <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>Revenue (Last 30 Days)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={revenueTrend}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="revenue" stroke="#667eea" strokeWidth={2} name="Revenue ($)" />
            <Line type="monotone" dataKey="order_count" stroke="#82ca9d" strokeWidth={2} name="Orders" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
        <div className="chart-container">
          <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>Top Customers</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Total Spent</th>
                  <th>Orders</th>
                </tr>
              </thead>
              <tbody>
                {topCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>{customer.name}</td>
                    <td>{customer.email}</td>
                    <td>${customer.total_spent.toFixed(2)}</td>
                    <td>{customer.orders_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="chart-container">
          <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>Best Selling Products</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={productPerformance.slice(0, 5)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="title" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total_revenue" fill="#667eea" name="Revenue ($)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default TenantDashboard;
