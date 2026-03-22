import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams, Link } from 'react-router-dom';

function MemberDetailPage({ token }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMemberData();
  }, []);

  const fetchMemberData = async () => {
    try {
      const response = await axios.get(`/api/members/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMember(response.data.member);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch member details');
    } finally {
      setLoading(false);
    }
  };

  const getMemberStatus = (expiryDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);

    if (expiry < today) return { text: 'Expired', class: 'badge-expired' };
    
    const daysUntil = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
    if (daysUntil <= 3) return { text: 'Expiring Soon', class: 'badge-expiring' };
    
    return { text: 'Active', class: 'badge-active' };
  };

  const getDaysRemaining = (expiryDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);

    const daysRemaining = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
    return daysRemaining;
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

  if (!member) {
    return (
      <div className="main-content">
        <div className="page-header">
          <h1>Member Not Found</h1>
        </div>
        <div className="card">
          <p>{error}</p>
          <Link to="/members" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Back to Members
          </Link>
        </div>
      </div>
    );
  }

  const status = getMemberStatus(member.expiry_date);
  const daysRemaining = getDaysRemaining(member.expiry_date);

  return (
    <div className="main-content">
      <div className="page-header">
        <h1>👤 {member.name}</h1>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2>Member Details</h2>
            <div style={{ marginTop: '0.5rem' }}>
              <span className={`badge ${status.class}`}>{status.text}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
            <Link to={`/members/${id}/edit`} className="btn btn-primary">
              ✏️ Edit
            </Link>
            <Link to="/members" className="btn btn-secondary">
              ← Back
            </Link>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-2xl)', marginTop: 'var(--spacing-xl)' }}>
          {/* Left Column */}
          <div>
            <div style={{ marginBottom: 'var(--spacing-xl)' }}>
              <label style={{ display: 'block', color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '0.25rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Phone Number
              </label>
              <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>{member.phone}</p>
            </div>

            <div style={{ marginBottom: 'var(--spacing-xl)' }}>
              <label style={{ display: 'block', color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '0.25rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Membership Plan
              </label>
              <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>
                {member.plan_id?.name} ({member.plan_id?.duration_days} days)
              </p>
            </div>

            <div style={{ marginBottom: 'var(--spacing-xl)' }}>
              <label style={{ display: 'block', color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '0.25rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Plan Price
              </label>
              <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>
                {member.plan_id?.price ? `₹${member.plan_id.price}` : 'Not specified'}
              </p>
            </div>
          </div>

          {/* Right Column */}
          <div>
            <div style={{ marginBottom: 'var(--spacing-xl)' }}>
              <label style={{ display: 'block', color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '0.25rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Join Date
              </label>
              <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>
                {new Date(member.join_date).toLocaleDateString('en-IN', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>

            <div style={{ marginBottom: 'var(--spacing-xl)' }}>
              <label style={{ display: 'block', color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '0.25rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Expiry Date
              </label>
              <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>
                {new Date(member.expiry_date).toLocaleDateString('en-IN', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>

            <div style={{ marginBottom: 'var(--spacing-xl)' }}>
              <label style={{ display: 'block', color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '0.25rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Days Remaining
              </label>
              <p style={{ 
                fontSize: '1.3rem', 
                fontWeight: '700',
                color: daysRemaining < 0 ? 'var(--danger)' : daysRemaining <= 3 ? 'var(--warning)' : 'var(--success)'
              }}>
                {daysRemaining < 0 ? `Expired ${Math.abs(daysRemaining)} days ago` : `${daysRemaining} days`}
              </p>
            </div>
          </div>
        </div>

        {/* Notes */}
        {member.notes && (
          <div style={{ 
            marginTop: 'var(--spacing-2xl)', 
            paddingTop: 'var(--spacing-xl)',
            borderTop: '1px solid var(--border)'
          }}>
            <label style={{ display: 'block', color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Notes
            </label>
            <p style={{ color: 'var(--text-dark)', lineHeight: '1.6' }}>
              {member.notes}
            </p>
          </div>
        )}

        {/* Admin Info */}
        <div style={{ 
          marginTop: 'var(--spacing-2xl)', 
          paddingTop: 'var(--spacing-xl)',
          borderTop: '1px solid var(--border)',
          fontSize: '0.9rem',
          color: 'var(--text-light)'
        }}>
          <p>
            Added by: <strong>{member.created_by?.name}</strong> on {new Date(member.created_at).toLocaleDateString()}
          </p>
          <p style={{ marginTop: '0.5rem' }}>
            Last updated: {new Date(member.updated_at).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}

export default MemberDetailPage;
