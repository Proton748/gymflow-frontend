import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function Dashboard({ token }) {
  const [stats, setStats] = useState(null);
  const [recentMembers, setRecentMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/dashboard/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });

      setStats(response.data.stats);
      setRecentMembers(response.data.recent_members);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="main-content">
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="page-header">
        <h1>📊 Dashboard</h1>
        <p style={{ color: 'var(--text-light)', marginTop: '0.5rem' }}>
          Welcome back! Here's your gym's overview.
        </p>
      </div>

      {error && <div className="error-message" style={{ marginBottom: '1rem' }}>{error}</div>}

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Members</div>
          <div className="stat-value">{stats?.total_members || 0}</div>
        </div>

        <div className="stat-card success">
          <div className="stat-label">Active Members</div>
          <div className="stat-value">{stats?.active_members || 0}</div>
        </div>

        <div className="stat-card danger">
          <div className="stat-label">Expired Members</div>
          <div className="stat-value">{stats?.expired_members || 0}</div>
        </div>

        <div className="stat-card warning">
          <div className="stat-label">Expiring Today</div>
          <div className="stat-value">{stats?.expiring_today || 0}</div>
        </div>
      </div>

      {/* Recent Members */}
      <div className="card">
        <div className="card-header">
          <h2>📝 Recent Members</h2>
          <Link to="/members/add" className="btn btn-primary">
            + Add Member
          </Link>
        </div>

        {recentMembers.length === 0 ? (
          <p style={{ color: 'var(--text-light)', padding: 'var(--spacing-lg) 0' }}>
            No members yet. <Link to="/members/add">Add your first member</Link>
          </p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Plan</th>
                  <th>Expiry Date</th>
                  <th>Added</th>
                </tr>
              </thead>
              <tbody>
                {recentMembers.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <Link to={`/members/${member.id}`} style={{ color: 'var(--primary)', fontWeight: '500' }}>
                        {member.name}
                      </Link>
                    </td>
                    <td>{member.plan}</td>
                    <td>
                      <span className={`badge badge-${new Date(member.expiry_date) < new Date() ? 'expired' : 'active'}`}>
                        {new Date(member.expiry_date).toLocaleDateString()}
                      </span>
                    </td>
                    <td>{new Date(member.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div style={{ marginTop: 'var(--spacing-2xl)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 'var(--spacing-lg)' }}>
        <Link to="/members" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
          👥 View All Members
        </Link>
        <Link to="/members/add" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
          ➕ Add New Member
        </Link>
      </div>
    </div>
  );
}

export default Dashboard;
