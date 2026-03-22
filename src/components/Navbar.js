import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navbar({ user, onLogout }) {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  const getUserInitial = () => {
    return user?.name?.charAt(0).toUpperCase() || 'U';
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <Link to="/" className="navbar-logo">
          💪 GymFlow
        </Link>
        <ul className="navbar-links">
          <li>
            <Link to="/" className={isActive('/')}>
              Dashboard
            </Link>
          </li>
          <li>
            <Link to="/members" className={isActive('/members')}>
              Members
            </Link>
          </li>
        </ul>
      </div>

      <div className="navbar-right">
        <div className="user-info">
          <div>
            <div style={{ fontWeight: '500' }}>{user?.name}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
              {user?.role === 'admin' ? '👨‍💼 Admin' : '👤 Staff'}
            </div>
          </div>
          <div className="user-avatar">{getUserInitial()}</div>
        </div>
        <button onClick={onLogout} className="btn btn-secondary">
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
