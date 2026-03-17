import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = React.useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand" onClick={() => navigate('/')}>BidSmart</div>
        <nav className="app-nav">
          <Link to="/">Dashboard</Link>
          <Link to="/create">Create Auction</Link>
          <span className="user-label">{user}</span>
          <button className="link-button" onClick={handleLogout}>
            Logout
          </button>
        </nav>
      </header>
      <main className="app-content">{children}</main>
    </div>
  );
}
