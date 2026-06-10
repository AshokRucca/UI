import React, { useState } from 'react';
import { MdEventBusy, MdRefresh, MdMailOutline, MdOutlineBadge } from 'react-icons/md';
import './DashboardHome.css';

export default function DashboardHome() {
  const [isLoading, setIsLoading] = useState(false);

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 800);
  };

  return (
    <div className="dashboard-home-container">
      <h1 className="dashboard-title">My Dashboard</h1>

      {/* Premium Profile Card */}
      <div className="profile-card">
        <div className="profile-section">
          <div className="profile-meta-row">
            <MdOutlineBadge className="meta-icon" />
            <div>
              <span className="meta-label">PROFILE</span>
              <p className="meta-value">Premium Enterprise Member</p>
            </div>
          </div>
        </div>
        <div className="profile-divider"></div>
        <div className="profile-section">
          <div className="profile-meta-row">
            <MdMailOutline className="meta-icon" />
            <div>
              <span className="meta-label">EMAIL</span>
              <p className="meta-value">user@example.com</p>
            </div>
          </div>
        </div>
      </div>

      {/* Events Section Header */}
      <div className="section-header">
        <h2 className="section-title">Your registered events</h2>
        <button 
          className={`refresh-btn ${isLoading ? 'spinning' : ''}`} 
          onClick={handleRefresh}
          disabled={isLoading}
        >
          <MdRefresh size={18} /> {isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Visual Empty State */}
      <div className="empty-state-card">
        <div className="icon-wrapper">
          <MdEventBusy size={48} className="empty-icon" />
        </div>
        <h3>No registered events found.</h3>
        <p>Register for an event to see it here.</p>
      </div>
    </div>
  );
}