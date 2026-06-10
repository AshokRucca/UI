import React, { useState, useEffect } from 'react';
import { MdSchool, MdAssignmentTurnedIn, MdPlusOne } from 'react-icons/md';
import './Enrollments.css';

export default function Enrollments() {
  // Form input states
  const [courseId, setCourseId] = useState('');
  const [enrollmentId, setEnrollmentId] = useState('');
  const [subModuleId, setSubModuleId] = useState('');

  // API Data State (Simulated initialization—replace/connect with your actual API fetch hook)
  const [enrollmentsData, setEnrollmentsData] = useState([
    {
      id: "enr_01",
      title: "HTML Complete Tutorial",
      duration: "4 Weeks",
      instructor: "Web Master",
      progress: 0
    }
  ]);

  // Handle Enrollment Cancellation API Pipeline
  const handleCancelEnrollment = (id) => {
    // Example UI state trigger—replace with your axios/fetch DELETE request
    if (window.confirm("Are you sure you want to cancel this enrollment?")) {
      setEnrollmentsData(prev => prev.filter(item => item.id !== id));
    }
  };

  return (
    <div className="enrollments-container">
      <div className="enrollments-header-main">
        <h1>Enrollments Management</h1>
        <p>Manage active course tracks, apply access tokens, and synchronize module completions.</p>
      </div>

      <div className="management-grid">
        {/* Section 1: Enroll Actions */}
        <div className="management-card">
          <div className="card-header-row">
            <div className="header-icon-frame purple">
              <MdPlusOne size={22} />
            </div>
            <h2>Enroll in a Course</h2>
          </div>
          <div className="form-group">
            <label>Course ID</label>
            <input 
              type="text" 
              placeholder="Enter course ID (e.g. CRS-2026)" 
              value={courseId} 
              onChange={(e) => setCourseId(e.target.value)} 
            />
          </div>
          <button className="purple-gradient-btn">ENROLL</button>
        </div>

        {/* Section 2: Progress Sync */}
        <div className="management-card">
          <div className="card-header-row">
            <div className="header-icon-frame blue">
              <MdAssignmentTurnedIn size={22} />
            </div>
            <h2>Update Progress</h2>
          </div>
          <div className="form-dual-row">
            <div className="form-group">
              <label>Enrollment ID</label>
              <input 
                type="text" 
                placeholder="E-983" 
                value={enrollmentId} 
                onChange={(e) => setEnrollmentId(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Sub-module ID</label>
              <input 
                type="text" 
                placeholder="MOD-04" 
                value={subModuleId} 
                onChange={(e) => setSubModuleId(e.target.value)}
              />
            </div>
          </div>
          <button className="purple-gradient-btn secondary-btn">UPDATE</button>
        </div>
      </div>

      {/* Dynamic API Data Enrollments Listing Area */}
      <div className="enrollment-list-section">
        <h2 className="list-title">My Enrollments ({enrollmentsData.length})</h2>
        
        {enrollmentsData.length === 0 ? (
          <div className="empty-state-card-gray">
            <div className="icon-circle">
              <MdSchool size={44} />
            </div>
            <h3>No enrollments found</h3>
            <p>You have not signed up for any curriculum routes yet.</p>
          </div>
        ) : (
          <div className="enrollments-cards-stack">
            {enrollmentsData.map((course) => (
              <div key={course.id || course._id} className="enrollment-premium-card">
                
                {/* Core Info Metadata Segment */}
                <div className="card-main-details">
                  <h3 className="card-course-title">{course.title}</h3>
                  <div className="card-meta-row">
                    <div className="meta-pill-item">
                      <span className="emoji-icon">⏱️</span>
                      <span>{course.duration || '4 Weeks'}</span>
                    </div>
                    <div className="meta-pill-item">
                      <span className="emoji-icon">🧑‍🏫</span>
                      <span>{course.instructor || 'Instructor'}</span>
                    </div>
                  </div>
                </div>

                {/* Interactive Performance Tracking Progress Bar Block */}
                <div className="card-progress-engine">
                  <div className="progress-labels">
                    <span>Course Progress</span>
                    <span>{course.progress || 0}%</span>
                  </div>
                  <div className="progress-track-line">
                    <div 
                      className="progress-fill-line" 
                      style={{ width: `${course.progress || 0}%` }}
                    ></div>
                  </div>
                </div>

                {/* Destructive Control Actions Block */}
                <div className="card-actions-wrapper">
                  <button 
                    className="cancel-action-btn"
                    onClick={() => handleCancelEnrollment(course.id)}
                  >
                    Cancel
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}