import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import TenantList from './TenantList';
import TenantDashboard from './TenantDashboard';
import './Dashboard.css';

function Dashboard({ token, setToken }) {
  const navigate = useNavigate();
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTenants = async () => {
    try {
      const response = await axios.get('/api/tenants', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTenants(response.data);
    } catch (error) {
      console.error('Failed to fetch tenants:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    setToken(null);
    navigate('/login');
  };

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="nav-brand">
          <h1>Store Analytics</h1>
        </div>
        <div className="nav-links">
          <Link to="/dashboard">Stores</Link>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        <Routes>
          <Route path="/" element={<TenantList tenants={tenants} loading={loading} token={token} onUpdate={fetchTenants} />} />
          <Route path="/tenant/:tenantId" element={<TenantDashboard token={token} />} />
        </Routes>
      </div>
    </div>
  );
}

export default Dashboard;
