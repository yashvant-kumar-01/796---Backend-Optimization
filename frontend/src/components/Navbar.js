import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user  = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        🚀 Task 796 — Backend Optimization
      </Link>
      <div className="navbar-links">
        <Link to="/"         className="nav-link">Home</Link>
        <Link to="/products" className="nav-link">Products</Link>
        <Link to="/search"   className="nav-link">🔍 Search</Link>
        {token ? (
          <>
            <Link to="/dashboard" className="nav-link">Dashboard</Link>
            <span style={{ color: 'rgba(255,255,255,0.7)', fontSize:'0.85rem' }}>
              Hi, {user.name || 'User'}
            </span>
            <button onClick={handleLogout} className="btn btn-outline btn-sm"
              style={{ color:'#fff', borderColor:'rgba(255,255,255,0.5)' }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login"    className="nav-link">Login</Link>
            <Link to="/register" className="nav-link">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
