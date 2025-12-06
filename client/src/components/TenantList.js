import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function TenantList({ tenants, loading, token, onUpdate }) {
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    shop_name: '',
    shop_domain: '',
    access_token: '',
    api_key: '',
    api_secret: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await axios.post('/api/tenants', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowForm(false);
      setFormData({ shop_name: '', shop_domain: '', access_token: '', api_key: '', api_secret: '' });
      onUpdate();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add store');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading stores...</div>;
  }

  return (
    <div className="tenant-list">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>Connected Stores</h2>
        <button className="btn" onClick={() => setShowForm(!showForm)} style={{ width: 'auto', padding: '8px 16px', fontSize: '14px' }}>
          {showForm ? 'Cancel' : 'Add Store'}
        </button>
      </div>

      {showForm && (
        <div className="add-tenant-form">
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '15px' }}>Connect Shopify Store</h3>
          {error && <div className="error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Store Name</label>
                <input
                  type="text"
                  value={formData.shop_name}
                  onChange={(e) => setFormData({ ...formData, shop_name: e.target.value })}
                  required
                  placeholder="My Store"
                />
              </div>
              <div className="form-group">
                <label>Shop Domain</label>
                <input
                  type="text"
                  value={formData.shop_domain}
                  onChange={(e) => setFormData({ ...formData, shop_domain: e.target.value })}
                  required
                  placeholder="mystore.myshopify.com"
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Access Token</label>
                <input
                  type="text"
                  value={formData.access_token}
                  onChange={(e) => setFormData({ ...formData, access_token: e.target.value })}
                  placeholder="Optional"
                />
              </div>
              <div className="form-group">
                <label>API Key</label>
                <input
                  type="text"
                  value={formData.api_key}
                  onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                  placeholder="Optional"
                />
              </div>
            </div>
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add Store'}
            </button>
          </form>
        </div>
      )}

      {tenants.length === 0 ? (
        <p style={{ marginTop: '20px', color: '#6b7280', fontSize: '14px' }}>You haven't connected any stores yet.</p>
      ) : (
        <div className="tenant-grid">
          {tenants.map((tenant) => (
            <div
              key={tenant.id}
              className="tenant-card"
              onClick={() => navigate(`/dashboard/tenant/${tenant.id}`)}
            >
              <h3>{tenant.shop_name}</h3>
              <p><strong>Domain:</strong> {tenant.shop_domain}</p>
              <p><strong>Status:</strong> {tenant.is_active ? '✅ Active' : '❌ Inactive'}</p>
              {tenant.last_sync_at && (
                <p><strong>Last Sync:</strong> {new Date(tenant.last_sync_at).toLocaleString()}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TenantList;
