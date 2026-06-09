import React, { useState, useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    closeMenu();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <NavLink to="/" className="navbar-logo" onClick={closeMenu}>
          <span className="logo-icon">S</span>
          SkillFlux
        </NavLink>

        <button className="navbar-toggle" onClick={toggleMenu} aria-label="Toggle navigation">
          <span className={`bar ${isOpen ? 'open' : ''}`}></span>
          <span className={`bar ${isOpen ? 'open' : ''}`}></span>
          <span className={`bar ${isOpen ? 'open' : ''}`}></span>
        </button>

        <ul className={`navbar-links ${isOpen ? 'active' : ''}`}>
          <li className="navbar-item">
            <NavLink 
              to="/" 
              className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
              end
            >
              Home
            </NavLink>
          </li>
          <li className="navbar-item">
            <NavLink 
              to="/courses" 
              className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Courses
            </NavLink>
          </li>

          <li className="navbar-item">
            <NavLink 
              to="/events" 
              className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Events
            </NavLink>
          </li>
          
          {user ? (
            <>
              {user.role === 'admin' ? (
                <li className="navbar-item">
                  <NavLink 
                    to="/admin" 
                    className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    Admin Panel
                  </NavLink>
                </li>
              ) : (
                <li className="navbar-item">
                  <NavLink 
                    to="/dashboard" 
                    className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    Dashboard
                  </NavLink>
                </li>
              )}
              <li className="navbar-item">
                <button 
                  onClick={handleLogout}
                  className="navbar-link navbar-logout-btn"
                  style={{
                    background: 'none',
                    border: 'none',
                    font: 'inherit',
                    cursor: 'pointer',
                    textAlign: 'left',
                    width: '100%'
                  }}
                >
                  Logout ({user.name.split(' ')[0]})
                </button>
              </li>
            </>
          ) : (
            <>
              <li className="navbar-item">
                <NavLink 
                  to="/login" 
                  className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  Login
                </NavLink>
              </li>
              <li className="navbar-item">
                <NavLink 
                  to="/signup" 
                  className={({ isActive }) => `navbar-link navbar-signup-btn ${isActive ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  Signup
                </NavLink>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
