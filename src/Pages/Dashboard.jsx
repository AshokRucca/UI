import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import apiConfig, { getHeaders } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const { user, token, loading, updateProfile } = useContext(AuthContext);
  const navigate = useNavigate();

  // Navigation tab states: 'events', 'courses', 'certificates'
  const [activeTab, setActiveTab] = useState('courses');

  // Profile Edit State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // API State
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [tabLoading, setTabLoading] = useState(true);
  const [tabError, setTabError] = useState('');

  // Prefill profile edit forms when user state is loaded
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  // Auth Redirect Guard
  useEffect(() => {
    if (!loading && !token) {
      navigate('/login');
    }
  }, [token, loading, navigate]);

  // Fetch Tab Data
  useEffect(() => {
    const fetchTabData = async () => {
      if (!token) return;
      setTabLoading(true);
      setTabError('');
      try {
        if (activeTab === 'events') {
          const res = await fetch(apiConfig.getMyRegisteredEvents, {
            headers: getHeaders(token),
          });
          const data = await res.json();
          if (res.ok || data.success) {
            const list = data.events || data.registrations || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []));
            setRegisteredEvents(list);
          } else {
            setTabError(data.error || 'Failed to fetch registered events.');
          }
        } else if (activeTab === 'courses') {
          const res = await fetch(apiConfig.myEnrollments, {
            headers: getHeaders(token),
          });
          const data = await res.json();
          if (res.ok || data.success) {
            const list = data.enrollments || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []));
            setEnrolledCourses(list);
          } else {
            setTabError(data.error || 'Failed to fetch enrolled courses.');
          }
        } else if (activeTab === 'certificates') {
          const res = await fetch(apiConfig.myCertificates, {
            headers: getHeaders(token),
          });
          const data = await res.json();
          if (res.ok || data.success) {
            const list = data.certificates || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []));
            setCertificates(list);
          } else {
            setTabError(data.error || 'Failed to fetch certificates.');
          }
        }
      } catch (err) {
        console.error('Fetch dashboard error:', err);
        setTabError('Failed to connect to the server.');
      } finally {
        setTabLoading(false);
      }
    };

    if (token) {
      fetchTabData();
    }
  }, [activeTab, token]);

  if (loading) {
    return (
      <div className="dashboard-page section">
        <div className="container" style={{ textAlign: 'center' }}>
          <h3>Loading dashboard...</h3>
        </div>
      </div>
    );
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMessage('');
    setProfileError('');
    setIsUpdating(true);

    const res = await updateProfile(name, email);
    setIsUpdating(false);

    if (res.success) {
      setProfileMessage('Profile updated successfully!');
      setIsEditing(false);
    } else {
      setProfileError(res.message);
    }
  };

  const handleCancelEnrollment = async (enrollmentId) => {
    if (!window.confirm('⚠ Are you sure you want to cancel your enrollment in this course?')) return;
    try {
      const res = await fetch(apiConfig.cancelEnrollment(enrollmentId), {
        method: 'PUT',
        headers: getHeaders(token),
      });
      const data = await res.json();
      if (res.ok || data.success) {
        setEnrolledCourses(prev => prev.filter(e => e._id !== enrollmentId));
      } else {
        alert(data.error || 'Failed to cancel enrollment.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to connect to the server.');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="dashboard-page section">
      <div className="container dashboard-container">
        <div className="dashboard-header-banner">
          <div className="dashboard-header-content">
            <h1>Welcome back, {user?.name || 'Student'}!</h1>
            <p>Track your academic achievements, manage enrollments, and view certifications.</p>
          </div>
        </div>

        <div className="dashboard-grid">
          {/* Left Panel: Profile Management */}
          <div className="dashboard-sidebar">
            <div className="dashboard-card profile-card">
              <div className="profile-avatar-large">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'S'}
              </div>
              <h3 className="profile-name">{user?.name}</h3>
              <span className="profile-role-badge">{user?.role === 'admin' ? 'Admin' : 'Student'}</span>

              <div className="profile-details-list">
                <div className="profile-detail-item">
                  <span className="detail-label">Email</span>
                  <span className="detail-value">{user?.email}</span>
                </div>
                {user?.role === 'admin' && (
                  <div className="profile-detail-item">
                    <span className="detail-label">Access Level</span>
                    <span className="detail-value" style={{ color: 'var(--primary-purple)', fontWeight: 'bold' }}>FULL SYSTEM ADMIN</span>
                  </div>
                )}
              </div>

              {!isEditing ? (
                <div className="profile-actions">
                  <button onClick={() => setIsEditing(true)} className="btn btn-outline edit-profile-btn">
                    Edit Profile
                  </button>
                  <Link to="/change-password" className="btn btn-text change-pwd-link">
                    🔑 Change Password
                  </Link>
                  {user?.role === 'admin' && (
                    <Link to="/admin" className="btn btn-primary" style={{ marginTop: '10px' }}>
                      ⚙️ Admin Console
                    </Link>
                  )}
                </div>
              ) : (
                <form onSubmit={handleUpdateProfile} className="profile-edit-form">
                  <div className="form-group">
                    <label htmlFor="editName">Full Name</label>
                    <input
                      type="text"
                      id="editName"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      disabled={isUpdating}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="editEmail">Email Address</label>
                    <input
                      type="email"
                      id="editEmail"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={isUpdating}
                    />
                  </div>

                  {profileMessage && <p className="success-message">{profileMessage}</p>}
                  {profileError && <p className="error-message">{profileError}</p>}

                  <div className="profile-form-buttons">
                    <button type="submit" className="btn btn-primary" disabled={isUpdating}>
                      {isUpdating ? 'Saving...' : 'Save'}
                    </button>
                    <button type="button" onClick={() => setIsEditing(false)} className="btn btn-outline" disabled={isUpdating}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right Panel: Tabs content */}
          <div className="dashboard-main-content">
            <div className="dashboard-card events-registry-card" style={{ padding: '24px' }}>
              
              {/* Tab headers */}
              <div style={{ display: 'flex', borderBottom: '1px solid var(--border-gray)', marginBottom: '24px', gap: '16px' }}>
                <button 
                  style={{
                    background: 'none',
                    border: 'none',
                    borderBottom: activeTab === 'courses' ? '3px solid var(--primary-purple)' : '3px solid transparent',
                    color: activeTab === 'courses' ? 'var(--primary-purple)' : 'var(--text-muted)',
                    fontSize: '1rem',
                    fontWeight: '700',
                    padding: '10px 16px',
                    cursor: 'pointer',
                    transition: 'var(--transition-smooth)'
                  }}
                  onClick={() => setActiveTab('courses')}
                >
                  My Courses ({enrolledCourses.length})
                </button>
                <button 
                  style={{
                    background: 'none',
                    border: 'none',
                    borderBottom: activeTab === 'events' ? '3px solid var(--primary-purple)' : '3px solid transparent',
                    color: activeTab === 'events' ? 'var(--primary-purple)' : 'var(--text-muted)',
                    fontSize: '1rem',
                    fontWeight: '700',
                    padding: '10px 16px',
                    cursor: 'pointer',
                    transition: 'var(--transition-smooth)'
                  }}
                  onClick={() => setActiveTab('events')}
                >
                  My Events ({registeredEvents.length})
                </button>
                <button 
                  style={{
                    background: 'none',
                    border: 'none',
                    borderBottom: activeTab === 'certificates' ? '3px solid var(--primary-purple)' : '3px solid transparent',
                    color: activeTab === 'certificates' ? 'var(--primary-purple)' : 'var(--text-muted)',
                    fontSize: '1rem',
                    fontWeight: '700',
                    padding: '10px 16px',
                    cursor: 'pointer',
                    transition: 'var(--transition-smooth)'
                  }}
                  onClick={() => setActiveTab('certificates')}
                >
                  My Certificates ({certificates.length})
                </button>
              </div>

              {tabLoading ? (
                <div className="loading-state">
                  <div className="adm-spinner" style={{ marginRight: '10px' }} />
                  <p>Loading details...</p>
                </div>
              ) : tabError ? (
                <div className="error-state">
                  <p style={{ color: '#e74c3c' }}>{tabError}</p>
                </div>
              ) : (
                <>
                  {/* COURSES TAB */}
                  {activeTab === 'courses' && (
                    <div>
                      {enrolledCourses.length === 0 ? (
                        <div className="empty-state">
                          <span className="empty-icon">🎓</span>
                          <h3>No Enrolled Courses</h3>
                          <p>You haven't enrolled in any educational paths yet.</p>
                          <Link to="/courses" className="btn btn-primary empty-btn">
                            Browse Courses
                          </Link>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                          {enrolledCourses.map((enrollment) => {
                            const course = enrollment.courseId || {};
                            const progress = enrollment.progressPercentage || enrollment.progress || 0;
                            const courseId = course._id || course.id || enrollment.courseId;
                            return (
                              <div key={enrollment._id} className="registered-event-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexGrow: 1 }}>
                                  <div className="event-row-icon">📚</div>
                                  <div className="event-row-details">
                                    <h4 className="event-row-name">{course.name || 'Untitled Course'}</h4>
                                    <div className="event-row-meta">
                                      <span>⏱️ {course.duration || 'Flexible'}</span>
                                      <span>👨‍🏫 {course.instructor || 'Staff'}</span>
                                    </div>
                                    {/* Progress bar */}
                                    <div style={{ marginTop: '10px', width: '100%', maxWidth: '300px' }}>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'bold', marginBottom: '4px' }}>
                                        <span>Course Progress</span>
                                        <span>{progress}%</span>
                                      </div>
                                      <div style={{ width: '100%', height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div style={{ width: `${progress}%`, height: '100%', backgroundColor: 'var(--primary-purple)', borderRadius: '4px', transition: 'width 0.4s ease' }} />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
                                  <Link to={`/courses/${courseId}`} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.9rem', textAlign: 'center' }}>
                                    {progress === 100 ? 'Review Course' : 'Resume Player'}
                                  </Link>
                                  <button
                                    onClick={() => handleCancelEnrollment(enrollment._id)}
                                    className="btn btn-outline"
                                    style={{ padding: '6px 12px', fontSize: '0.8rem', borderColor: '#e74c3c', color: '#e74c3c' }}
                                  >
                                    Cancel Enrollment
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* EVENTS TAB */}
                  {activeTab === 'events' && (
                    <div>
                      {registeredEvents.length === 0 ? (
                        <div className="empty-state">
                          <span className="empty-icon">📅</span>
                          <h3>No Registered Events</h3>
                          <p>You haven't registered for any upcoming webinars or seminars yet.</p>
                          <Link to="/events" className="btn btn-primary empty-btn">
                            Browse Events
                          </Link>
                        </div>
                      ) : (
                        <div className="registered-events-list">
                          {registeredEvents.map((reg) => {
                            // Backend registration structure check
                            const eventTitle = reg.name || reg.title || (reg.eventId?.name || reg.eventId?.title) || 'LMS Seminar Session';
                            const eventDate = reg.date || reg.eventId?.date || 'Scheduled Date';
                            const eventLocation = reg.location || reg.eventId?.location || 'Online Session';
                            const eventDesc = reg.description || reg.eventId?.description || 'Learn advanced workflows with industry leading instructors.';

                            return (
                              <div className="registered-event-row" key={reg._id || reg.id}>
                                <div className="event-row-icon">💻</div>
                                <div className="event-row-details">
                                  <h4 className="event-row-name">{eventTitle}</h4>
                                  <div className="event-row-meta">
                                    <span>📅 {eventDate}</span>
                                    <span>📍 {eventLocation}</span>
                                  </div>
                                  <p className="event-row-desc">{eventDesc}</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* CERTIFICATES TAB */}
                  {activeTab === 'certificates' && (
                    <div>
                      {certificates.length === 0 ? (
                        <div className="empty-state">
                          <span className="empty-icon">🏆</span>
                          <h3>No Certificates Yet</h3>
                          <p>Complete any course to 100% and generate your official learning certification here.</p>
                        </div>
                      ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                          {certificates.map((cert) => {
                            const courseName = cert.courseId?.name || 'Academic Course';
                            const certId = cert._id || cert.id || '';
                            return (
                              <div key={certId} className="registered-event-row" style={{ flexDirection: 'column', gap: '12px', background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)', borderColor: '#d8b4fe' }}>
                                <div style={{ fontSize: '2.5rem' }}>🎓</div>
                                <h4 style={{ fontSize: '1.1rem', fontWeight: '800', margin: '4px 0' }}>Certificate of Completion</h4>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                                  This certifies that you have completed <strong>{courseName}</strong>.
                                </p>
                                <div style={{ fontSize: '0.75rem', color: '#7c3aed', fontWeight: 'bold', borderTop: '1px solid #e9d5ff', paddingTop: '8px', marginTop: '4px' }}>
                                  ID: {certId.toUpperCase()}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
