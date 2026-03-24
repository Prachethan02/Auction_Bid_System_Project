import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, isAuthenticated, logout } = React.useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand" onClick={() => navigate('/')}>BidSmart</div>
        {isAuthenticated && (
          <nav className="app-nav">
            <Link to="/">Dashboard</Link>
            <Link to="/create">Create</Link>
            <Link to="/my-auctions">My Auctions</Link>
            <Link to="/my-bids">My Bids</Link>
            <Link to="/history">History</Link>
            <Link to="/profile">Profile</Link>
            <span className="user-label">{user}</span>
            <button className="link-button" onClick={handleLogout}>
              Logout
            </button>
          </nav>
        )}
      </header>
      <main className="app-content">{children}</main>
    </div>
  );
}
