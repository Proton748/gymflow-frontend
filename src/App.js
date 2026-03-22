import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';

// Pages
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import MembersListPage from './pages/MembersListPage';
import AddEditMemberPage from './pages/AddEditMemberPage';
import MemberDetailPage from './pages/MemberDetailPage';
import Navbar from './components/Navbar';

// Styles
import './App.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchCurrentUser = async () => {
    try {
      const response = await axios.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCurrentUser(response.data.user);
    } catch (error) {
      console.error('Failed to fetch user:', error);
      setToken(null);
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (newToken, user) => {
    setToken(newToken);
    setCurrentUser(user);
    localStorage.setItem('token', newToken);
  };

  const handleLogout = () => {
    setToken(null);
    setCurrentUser(null);
    localStorage.removeItem('token');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <Router>
      <div className="app">
        {token && <Navbar user={currentUser} onLogout={handleLogout} />}
        <Routes>
          <Route
            path="/login"
            element={token ? <Navigate to="/" /> : <LoginPage onLogin={handleLogin} />}
          />
          <Route
            path="/"
            element={token ? <Dashboard token={token} /> : <Navigate to="/login" />}
          />
          <Route
            path="/members"
            element={token ? <MembersListPage token={token} /> : <Navigate to="/login" />}
          />
          <Route
            path="/members/add"
            element={token ? <AddEditMemberPage token={token} /> : <Navigate to="/login" />}
          />
          <Route
            path="/members/:id/edit"
            element={token ? <AddEditMemberPage token={token} /> : <Navigate to="/login" />}
          />
          <Route
            path="/members/:id"
            element={token ? <MemberDetailPage token={token} /> : <Navigate to="/login" />}
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
