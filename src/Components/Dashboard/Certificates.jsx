import React from 'react';
import { MdEmojiEvents, MdRefresh, MdWorkspacePremium } from 'react-icons/md';
import './Certificates.css'; 

export default function Certificates() {
  return (
    <div className="certificates-container">
      <div className="certificates-header">
        <div>
          <h1 className="cert-title">My Certificates</h1>
          <p className="cert-subtitle">0 certificate(s) earned</p>
        </div>
        <button className="cert-refresh-btn">
          <MdRefresh size={18} /> Refresh
        </button>
      </div>

      {/* Generation Engine Area */}
      <div className="generator-card">
        <div className="gen-meta">
          <div className="gen-icon-frame">
            <MdWorkspacePremium size={26} />
          </div>
          <div>
            <h3>Generate New Certificate</h3>
            <p>Course progress must be 100% to generate a valid system certificate.</p>
          </div>
        </div>
        
        <div className="gen-action-bar">
          <select className="cert-dropdown" defaultValue="">
            <option value="" disabled>-- Select Course --</option>
            <option value="1">Advanced React Architecture</option>
            <option value="2">Enterprise UI/UX Design Systems</option>
            <option value="3">Predictive Data Analytics Engine</option>
          </select>
          <button className="generate-gradient-btn">GENERATE CERTIFICATE</button>
        </div>
      </div>

      {/* Big Empty State Display */}
      <div className="cert-empty-state">
        <div className="trophy-housing">
          <MdEmojiEvents size={52} />
        </div>
        <h2>No certificates yet</h2>
        <p>Complete a certified course route with 100% submission progress to unlock credentials.</p>
      </div>
    </div>
  );
}