import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { 
  MdDashboard, 
  MdAccountTree, 
  MdMenuBook, 
  MdSchool, 
  MdWorkspacePremium, 
  MdEvent 
} from 'react-icons/md';

// Import View Components
import DashboardHome from '../Components/Dashboard/DashboardHome';
import Hierarchy from '../Components/Dashboard/Hierarchy';
import Content from '../Components/Dashboard/Content';
import Enrollments from '../Components/Dashboard/Enrollments';
import Certificates from '../Components/Dashboard/Certificates';
import Events from '../Components/Dashboard/Events';

// Global Styles Injection for Font and Dashboard Layout Shell
const injectGlobalStyles = () => {
  if (!document.getElementById('learnexa-fonts')) {
    const link = document.createElement('link');
    link.id = 'learnexa-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';
    document.head.appendChild(link);
  }
};

export default function Dashboard1() {
  injectGlobalStyles();

  const containerStyle = {
    fontFamily: "'Inter', sans-serif",
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
    padding: '40px 20px',
    boxSizing: 'border-box'
  };

  const innerContainerStyle = {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '32px'
  };

  const navbarStyle = {
    backgroundColor: '#ffffff',
    height: '72px',
    borderRadius: '18px',
    border: '1px solid #e5e7eb',
    padding: '0 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
    flexWrap: 'wrap',
    gap: '12px'
  };

  const logoStyle = {
    fontSize: '34px',
    fontWeight: '700',
    color: '#2563eb',
    letterSpacing: '-0.5px',
    textDecoration: 'none'
  };

  const navGroupStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  };

  return (
    <Router>
      <div style={containerStyle}>
        <div style={innerContainerStyle}>
          {/* Top Navigation Bar */}
          <header style={navbarStyle}>
            <a href="/" style={logoStyle}></a>
            <nav style={navGroupStyle}>
              <NavLink 
                to="/dashboard" 
                className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
              >
                <MdDashboard size={20} /> Dashboard
              </NavLink>
              <NavLink 
                to="/hierarchy" 
                className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
              >
                <MdAccountTree size={20} /> Hierarchy
              </NavLink>
              <NavLink 
                to="/content" 
                className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
              >
                <MdMenuBook size={20} /> Content
              </NavLink>
              <NavLink 
                to="/enrollments" 
                className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
              >
                <MdSchool size={20} /> Enrollments
              </NavLink>
              <NavLink 
                to="/certificates" 
                className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
              >
                <MdWorkspacePremium size={20} /> Certificates
              </NavLink>
              <NavLink 
                to="/events" 
                className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
              >
                <MdEvent size={20} /> Events
              </NavLink>
            </nav>
          </header>

          {/* Dynamic Render Subsystem */}
          <main style={{ width: '100%' }}>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardHome />} />
              <Route path="/hierarchy" element={<Hierarchy />} />
              <Route path="/content" element={<Content />} />
              <Route path="/enrollments" element={<Enrollments />} />
              <Route path="/certificates" element={<Certificates />} />
              <Route path="/events" element={<Events />} />
            </Routes>
          </main>
        </div>
      </div>

      {/* Embedded Global Utilities for Core Shared Nav Animation Rules */}
      <style>{`
        .nav-btn {
          height: 48px;
          padding: 0 22px;
          border-radius: 14px;
          font-size: 15px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          background: #ffffff;
          border: 1px solid #d1d5db;
          color: #374151;
          transition: all 0.3s ease;
          cursor: pointer;
        }
        .nav-btn:hover {
          transform: translateY(-1px);
          border-color: #9ca3af;
          color: #111827;
        }
        .nav-btn.active {
          background: #2563eb;
          color: #ffffff;
          border: none;
        }
        .nav-btn.active:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
        }
        @media (max-width: 1024px) {
          header { height: auto !important; padding: 16px !important; justify-content: center !important; }
          .nav-btn { height: 42px; padding: 0 14px; font-size: 14px; border-radius: 10px; }
        }
      `}</style>
    </Router>
  );
}