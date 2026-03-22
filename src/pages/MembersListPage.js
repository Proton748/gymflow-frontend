import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function MembersListPage({ token }) {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMembers();
  }, [search, status]);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (status) params.status = status;

      const response = await axios.get('/api/members', {
        params,
        headers: { Authorization: `Bearer ${token}` }
      });

      setMembers(response.data.members);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch members');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this member?')) return;

    try {
      await axios.delete(`/api/members/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMembers(members.filter(m => m.id !== id));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete member');
    }
  };

  const getMemberStatus = (expiryDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);

    if (expiry < today) return 'expired';
    
    const daysUntil = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
    if (daysUntil <= 3) return 'expiring';
    
    return 'active';
  };

  const getBadgeClass = (status) => {
    if (status === 'expired') return 'badge-expired';
    if (status === 'expiring') return 'badge-expiring';
    return 'badge-active';
  };

  return (
    <div className="main-content">
      <div className="page-header">
        <h1>👥 Members</h1>
        <p style={{ color: 'var(--text-light)', marginTop: '0.5rem' }}>
          Manage gym members and memberships
        </p>
      </div>

      {error && <div className="error-message" style={{ marginBottom: '1rem' }}>{error}</div>}

      <div className="card">
        <div className="card-header">
          <h2>Members List</h2>
          <Link to="/members/add" className="btn btn-primary">
            + Add Member
          </Link>
        </div>

        {/* Search & Filters */}
        <div className="search-filter-container">
          <input
            type="text"
            className="search-input"
            placeholder="Search by name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="filter-buttons">
            <button
              className={`filter-btn ${status === '' ? 'active' : ''}`}
              onClick={() => setStatus('')}
            >
              All
            </button>
            <button
              className={`filter-btn ${status === 'active' ? 'active' : ''}`}
              onClick={() => setStatus('active')}
            >
              Active
            </button>
            <button
              className={`filter-btn ${status === 'expired' ? 'active' : ''}`}
              onClick={() => setStatus('expired')}
            >
              Expired
            </button>
            <button
              className={`filter-btn ${status === 'expiring_soon' ? 'active' : ''}`}
              onClick={() => setStatus('expiring_soon')}
            >
              Expiring Soon
            </button>
          </div>
        </div>

        {/* Members Table */}
        {loading ? (
          <div style={{ padding: 'var(--spacing-2xl)', textAlign: 'center' }}>
            <div className="spinner"></div>
          </div>
        ) : members.length === 0 ? (
          <p style={{ padding: 'var(--spacing-2xl)', textAlign: 'center', color: 'var(--text-light)' }}>
            No members found. <Link to="/members/add">Add your first member</Link>
          </p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Plan</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => {
                  const memberStatus = getMemberStatus(member.expiry_date);
                  return (
                    <tr key={member._id}>
                      <td>
                        <Link to={`/members/${member._id}`} style={{ color: 'var(--primary)', fontWeight: '500' }}>
                          {member.name}
                        </Link>
                      </td>
                      <td>{member.phone}</td>
                      <td>{member.plan_id?.name}</td>
                      <td>{new Date(member.expiry_date).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge ${getBadgeClass(memberStatus)}`}>
                          {memberStatus === 'expiring' ? 'Expiring Soon' : memberStatus.charAt(0).toUpperCase() + memberStatus.slice(1)}
                        </span>
                      </td>
                      <td>
                        <div className="actions">
                          <Link to={`/members/${member._id}`} className="action-btn action-view">
                            View
                          </Link>
                          <Link to={`/members/${member._id}/edit`} className="action-btn action-edit">
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDelete(member._id)}
                            className="action-btn action-delete"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <p style={{ marginTop: 'var(--spacing-lg)', color: 'var(--text-light)', fontSize: '0.9rem' }}>
          Showing {members.length} {status ? 'filtered ' : ''}member{members.length !== 1 ? 's' : ''}
        </p>
      </div>
    </div>
  );
}

export default MembersListPage;
