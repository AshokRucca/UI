import React, { useState, useContext, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside of it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
    setDropdownOpen(false);
  };

  const closeMenu = () => {
    setIsOpen(false);
    setDropdownOpen(false);
  };

  const toggleDropdown = () => setDropdownOpen(!dropdownOpen);

  const handleLogout = async () => {
    await logout();
    closeMenu();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo Section */}
        <NavLink to="/" className="navbar-logo" onClick={closeMenu}>
          <span className="logo-icon">S</span>
          SkillFlux
        </NavLink>

        {/* Mobile Hamburger Toggle */}
        <button className="navbar-toggle" onClick={toggleMenu} aria-label="Toggle navigation">
          <span className={`bar ${isOpen ? 'open' : ''}`}></span>
          <span className={`bar ${isOpen ? 'open' : ''}`}></span>
          <span className={`bar ${isOpen ? 'open' : ''}`}></span>
        </button>

        {/* Navigation Links */}
        <ul className={`navbar-links ${isOpen ? 'active' : ''}`}>
          <li className="navbar-item">
            <NavLink to="/" className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`} onClick={closeMenu} end>
              Home
            </NavLink>
          </li>
          <li className="navbar-item">
            <NavLink to="/courses" className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
              Courses
            </NavLink>
          </li>
          <li className="navbar-item">
            <NavLink to="/events" className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
              Events
            </NavLink>
          </li>
          
          {user ? (
            <li className="navbar-item profile-dropdown-container" ref={dropdownRef}>
              {/* Profile Image Button (No Name) */}
              <button className="profile-btn" onClick={toggleDropdown} aria-haspopup="true" aria-expanded={dropdownOpen}>
                <img 
                  src={user.profilePic || `https://ui-avatars.com/api/?name=${user.name}&background=6366f1&color=fff&rounded=true`} 
                  alt="Profile" 
                  className="profile-img" 
                />
              </button>
              
              {/* Dropdown Menu */}
              <div className={`profile-dropdown ${dropdownOpen ? 'show' : ''}`}>
                {/* User Info Header Displayed ONLY in Dropdown */}
                <div className="dropdown-header">
                  <span className="dropdown-name">{user.name}</span>
                  <span className="dropdown-role">{user.role || 'Member'}</span>
                </div>
                
                <div className="dropdown-divider"></div>

                {user.role === 'admin' ? (
                  <NavLink to="/admin" className="dropdown-item" onClick={closeMenu}>Admin Panel</NavLink>
                ) : (
                  <NavLink to="/dashboard" className="dropdown-item" onClick={closeMenu}>Dashboard</NavLink>
                )}
                <NavLink to="/profile" className="dropdown-item" onClick={closeMenu}>
                  Profile
                </NavLink>
                <button onClick={handleLogout} className="dropdown-item logout-btn">
                  Logout
                </button>
              </div>
            </li>
          ) : (
            <>
              <li className="navbar-item">
                <NavLink to="/login" className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
                  Login
                </NavLink>
              </li>
              <li className="navbar-item">
                <NavLink to="/signup" className={({ isActive }) => `navbar-link navbar-signup-btn ${isActive ? 'active' : ''}`} onClick={closeMenu}>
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