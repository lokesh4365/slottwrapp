import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../AuthContext';

const Navbar = () => {
  const { user, logoutUser } = useContext(AuthContext);

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <h1>SlotSwapper</h1>
        {user ? (
          <ul className="nav-links">
            <li><Link to="/dashboard">My Calendar</Link></li>
            <li><Link to="/marketplace">Marketplace</Link></li>
            <li><Link to="/requests">Requests</Link></li>
            <li><button onClick={logoutUser}>Logout</button></li>
          </ul>
        ) : (
          <ul className="nav-links">
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/signup">Sign Up</Link></li>
          </ul>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
