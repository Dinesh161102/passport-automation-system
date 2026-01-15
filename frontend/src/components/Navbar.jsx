import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api.jsx';

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await authService.getCurrentUser();
        setUser(res.data);
      } catch (error) {
        console.error('Error fetching user:', error);
      }
    };
    
    if (token) {
      fetchUser();
    }
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (!token) return null;

  // Get user initials for avatar
  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const renderNavLinks = () => {
    if (!user) return null;

    switch (user.role) {
      case 'psk_officer':
        return (
          <>
            <li><Link to="/psk/dashboard" className="nav-link">Dashboard</Link></li>
          </>
        );
      case 'police_officer':
        return (
          <>
            <li><Link to="/police/dashboard" className="nav-link">Dashboard</Link></li>
          </>
        );
      case 'admin':
        return (
          <>
            <li><Link to="/admin/dashboard" className="nav-link">Dashboard</Link></li>
          </>
        );
      default: // applicant
        return (
          <>
            <li><Link to="/dashboard" className="nav-link">Dashboard</Link></li>
            <li><Link to="/applications" className="nav-link">Applications</Link></li>
            <li><Link to="/track" className="nav-link">Track Status</Link></li>
            <li><Link to="/notifications" className="nav-link">Notifications</Link></li>
          </>
        );
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <div className="navbar-brand">Passport Seva</div>
        <ul className="navbar-nav">
          {renderNavLinks()}
        </ul>
        <div className="navbar-user">
          {user && (
            <div className="user-info">
              <div className="user-avatar">{getInitials(user.full_name || user.username)}</div>
              <div className="user-details">
                <div className="user-name">{user.full_name || user.username}</div>
                <div className="user-role">{user.role.replace(/_/g, ' ')}</div>
              </div>
            </div>
          )}
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
