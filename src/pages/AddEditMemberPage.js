import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

function AddEditMemberPage({ token }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    plan_id: '',
    join_date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const [expiryDate, setExpiryDate] = useState('');
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPlans();
    if (isEdit) {
      fetchMemberData();
    }
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await axios.get('/api/plans', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPlans(response.data.plans);
    } catch (err) {
      setError('Failed to fetch plans');
    }
  };

  const fetchMemberData = async () => {
    try {
      const response = await axios.get(`/api/members/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const member = response.data.member;
      setFormData({
        name: member.name,
        phone: member.phone,
        plan_id: member.plan_id._id,
        join_date: new Date(member.join_date).toISOString().split('T')[0],
        notes: member.notes
      });
      setExpiryDate(new Date(member.expiry_date).toLocaleDateString());
    } catch (err) {
      setError('Failed to fetch member data');
    }
  };

  const calculateExpiry = (joinDate, planId) => {
    if (!joinDate || !planId) return '';

    const plan = plans.find(p => p._id === planId);
    if (!plan) return '';

    const join = new Date(joinDate);
    const expiry = new Date(join);
    expiry.setDate(expiry.getDate() + plan.duration_days);

    return expiry.toLocaleDateString();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'plan_id' || name === 'join_date') {
      const newData = {
        ...formData,
        [name]: value
      };
      const calculatedExpiry = calculateExpiry(
        name === 'join_date' ? value : formData.join_date,
        name === 'plan_id' ? value : formData.plan_id
      );
      setExpiryDate(calculatedExpiry);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isEdit) {
        await axios.put(`/api/members/${id}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSuccess('Member updated successfully!');
      } else {
        await axios.post('/api/members', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSuccess('Member added successfully!');
      }

      setTimeout(() => {
        navigate('/members');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content">
      <div className="page-header">
        <h1>{isEdit ? '✏️ Edit Member' : '➕ Add New Member'}</h1>
      </div>

      <div className="card" style={{ maxWidth: '600px' }}>
        {error && <div className="error-message" style={{ marginBottom: '1rem' }}>{error}</div>}
        {success && <div style={{ color: 'var(--success)', marginBottom: '1rem' }}>{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="John Doe"
              />
            </div>

            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                required
                placeholder="9876543210"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Select Plan *</label>
              <select
                name="plan_id"
                value={formData.plan_id}
                onChange={handleInputChange}
                required
              >
                <option value="">-- Choose a plan --</option>
                {plans.map(plan => (
                  <option key={plan._id} value={plan._id}>
                    {plan.name} ({plan.duration_days} days)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Join Date *</label>
              <input
                type="date"
                name="join_date"
                value={formData.join_date}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Expiry Date (Auto-calculated)</label>
            <input
              type="text"
              value={expiryDate}
              disabled
              placeholder="Will be calculated automatically"
              style={{ backgroundColor: 'var(--light)', cursor: 'not-allowed' }}
            />
            <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', marginTop: '0.5rem' }}>
              Automatically calculated based on plan duration
            </p>
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="Add any additional notes..."
              rows="4"
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', gap: 'var(--spacing-lg)' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ flex: 1 }}
              >
                {loading ? 'Saving...' : isEdit ? 'Update Member' : 'Add Member'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/members')}
                style={{ flex: 1 }}
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddEditMemberPage;
