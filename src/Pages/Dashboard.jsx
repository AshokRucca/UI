import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import apiConfig, { getHeaders } from '../services/api';
import ToastNotification, { useToast } from '../Components/ToastNotification';
import './Dashboard.css';

/* ── Helpers ── */
const formatDate = (d) => {
  if (!d) return 'N/A';
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const BASE = 'https://brillon-tasks-1.onrender.com/api/v1';

const TABS = ['dashboard', 'my-learning', 'hierarchy', 'content', 'enrollments', 'certificates', 'events'];
const TAB_LABELS = {
  dashboard: 'Overview',
  'my-learning': 'My Learning',
  hierarchy: 'Hierarchy',
  content: 'Content',
  enrollments: 'Enrollments',
  certificates: 'Certificates',
  events: 'Events',
};

const EVENT_GRADIENTS = [
  'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
  'linear-gradient(135deg, #14B8A6 0%, #06B6D4 100%)',
  'linear-gradient(135deg, #3B82F6 0%, #6366F1 100%)',
  'linear-gradient(135deg, #F97316 0%, #FB7185 100%)',
  'linear-gradient(135deg, #10b981 0%, #06B6D4 100%)',
  'linear-gradient(135deg, #f59e0b 0%, #F97316 100%)',
];

const COURSE_GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
  'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)',
];

/* ── Stat Card Component ── */
const StatCard = ({ icon, value, label, color, sublabel }) => (
  <div className="db-stat-card">
    <div className="db-stat-icon-wrap" style={{ background: color }}>
      {icon}
    </div>
    <div className="db-stat-info">
      <div className="db-stat-value">{value}</div>
      <div className="db-stat-label">{label}</div>
      {sublabel && <div className="db-stat-sublabel">{sublabel}</div>}
    </div>
  </div>
);

/* ================================================================
   MAIN COMPONENT
   ================================================================ */
const Dashboard = () => {
  const { user, token, loading, logout, updateProfile } = useContext(AuthContext);
  const navigate = useNavigate();
  const { toasts, showToast, removeToast } = useToast();

  const [activeTab, setActiveTab] = useState('dashboard');

  /* ── Profile ── */
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  /* ── Hierarchy ── */
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState(null);
  const [domains, setDomains] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState(null);
  const [tracks, setTracks] = useState([]);

  /* ── Content ── */
  const [courses, setCourses] = useState([]);
  const [selectedTrackId, setSelectedTrackId] = useState('');

  /* ── Enrollments (shared across tabs) ── */
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [enrollmentsLoading, setEnrollmentsLoading] = useState(false);
  const [enrollCourseId, setEnrollCourseId] = useState('');
  const [enrollMsg, setEnrollMsg] = useState('');
  const [enrollErr, setEnrollErr] = useState('');
  const [progressEnrollId, setProgressEnrollId] = useState('');
  const [progressSubModId, setProgressSubModId] = useState('');
  const [progressMsg, setProgressMsg] = useState('');
  const [progressErr, setProgressErr] = useState('');

  /* ── Certificates ── */
  const [certificates, setCertificates] = useState([]);
  const [selectedCertCourse, setSelectedCertCourse] = useState('');

  /* ── Events ── */
  const [events, setEvents] = useState([]);
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(false);

  /* ── Tab meta ── */
  const [tabLoading, setTabLoading] = useState(false);
  const [tabError, setTabError] = useState('');

  /* Prefill profile */
  useEffect(() => {
    if (user) { setName(user.name || ''); setEmail(user.email || ''); }
  }, [user]);

  /* Auth guard */
  useEffect(() => {
    if (!loading && !token) navigate('/login');
  }, [token, loading, navigate]);

  /* ── Fetch enrollments on mount (shared state) ── */
  const fetchEnrollments = useCallback(async () => {
    if (!token) return;
    setEnrollmentsLoading(true);
    try {
      const res = await fetch(`${BASE}/enrollments/me`, { headers: getHeaders(token) });
      const d = await res.json();
      setEnrolledCourses(d.enrollments || (Array.isArray(d.data) ? d.data : Array.isArray(d) ? d : []));
    } catch (err) {
      console.error(err);
    } finally {
      setEnrollmentsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchEnrollments();
  }, [fetchEnrollments]);

  /* Fetch certificates on mount */
  const fetchCertificates = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${BASE}/certificates/me`, { headers: getHeaders(token) });
      const d = await res.json();
      setCertificates(d.certificates || (Array.isArray(d.data) ? d.data : Array.isArray(d) ? d : []));
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    fetchCertificates();
  }, [fetchCertificates]);

  /* Tab data loader */
  useEffect(() => {
    if (!token) return;
    const go = async () => {
      setTabLoading(true);
      setTabError('');
      try {
        if (activeTab === 'dashboard' || activeTab === 'my-learning') {
          const res = await fetch(`${BASE}/user/my-events`, { headers: { Authorization: `Bearer ${token}` } });
          const d = await res.json();
          setRegisteredEvents(d.events || d.registrations || []);
        } else if (activeTab === 'hierarchy') {
          const res = await fetch(`${BASE}/hierarchy/departments`, { headers: getHeaders(token) });
          const d = await res.json();
          setDepartments(d.departments || d.data || (Array.isArray(d) ? d : []));
        } else if (activeTab === 'certificates') {
          await fetchCertificates();
        }
      } catch (err) {
        console.error(err);
        setTabError('Failed to connect to the server.');
      } finally {
        setTabLoading(false);
      }
    };
    go();
  }, [activeTab, token]);

  /* ── Computed Dashboard Stats ── */
  const totalEnrolled = enrolledCourses.length;
  const completedCourses = enrolledCourses.filter(e => (e.progressPercentage || e.progress || 0) === 100);
  const activeCourses = enrolledCourses.filter(e => {
    const p = e.progressPercentage || e.progress || 0;
    return p > 0 && p < 100;
  });
  const overallCompletion = totalEnrolled > 0
    ? Math.round(enrolledCourses.reduce((acc, e) => acc + (e.progressPercentage || e.progress || 0), 0) / totalEnrolled)
    : 0;
  const estimatedHours = totalEnrolled * 10;
  const certsEarned = certificates.length;

  /* Hierarchy drilldown helpers */
  const loadCategories = async (deptId) => {
    setSelectedDept(deptId); setCategories([]); setSelectedCat(null); setDomains([]); setTracks([]);
    const res = await fetch(`${BASE}/hierarchy/categories?departmentId=${deptId}`, { headers: getHeaders(token) });
    const d = await res.json();
    setCategories(d.categories || d.data || []);
  };
  const loadDomains = async (catId) => {
    setSelectedCat(catId); setDomains([]); setSelectedDomain(null); setTracks([]);
    const res = await fetch(`${BASE}/hierarchy/domains?categoryId=${catId}`, { headers: getHeaders(token) });
    const d = await res.json();
    setDomains(d.domains || d.data || []);
  };
  const loadTracks = async (domainId) => {
    setSelectedDomain(domainId); setTracks([]);
    const res = await fetch(`${BASE}/hierarchy/tracks?domainId=${domainId}`, { headers: getHeaders(token) });
    const d = await res.json();
    setTracks(d.tracks || d.data || []);
  };
  const loadCourses = async (trackId) => {
    setSelectedTrackId(trackId);
    const res = await fetch(`${BASE}/content/courses?trackId=${trackId}`, { headers: getHeaders(token) });
    const d = await res.json();
    setCourses(d.courses || d.data || []);
  };

  /* Events */
  const fetchEvents = async () => {
    setLoadingEvents(true);
    try {
      const res = await fetch(`${BASE}/user/events`, { headers: { Authorization: `Bearer ${token}` } });
      const d = await res.json();
      setEvents(d.events || d.data || []);
    } catch (e) { console.error(e); } finally { setLoadingEvents(false); }
  };
  const fetchMyEvents = async () => {
    try {
      const res = await fetch(`${BASE}/user/my-events`, { headers: { Authorization: `Bearer ${token}` } });
      const d = await res.json();
      setRegisteredEvents(d.events || d.registrations || []);
    } catch (e) { console.error(e); }
  };
  const registerEvent = async (eventId) => {
    try {
      const res = await fetch(`${BASE}/user/events/register/${eventId}`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}` }
      });
      const d = await res.json();
      if (res.ok) {
        showToast('Successfully registered for the event!', 'success');
        fetchMyEvents();
      } else {
        showToast(d.message || 'Registration failed', 'error');
      }
    } catch {
      showToast('Server error. Please try again.', 'error');
    }
  };

  useEffect(() => {
    if (activeTab === 'events') { fetchEvents(); fetchMyEvents(); }
  }, [activeTab]);

  /* Enrollments */
  const handleEnroll = async (e) => {
    e.preventDefault(); setEnrollMsg(''); setEnrollErr('');
    try {
      const res = await fetch(`${BASE}/enrollments`, {
        method: 'POST', headers: getHeaders(token), body: JSON.stringify({ courseId: enrollCourseId }),
      });
      const d = await res.json();
      if (res.ok || d.success) {
        setEnrollMsg('Enrolled successfully!');
        setEnrollCourseId('');
        showToast('Successfully enrolled in course!', 'success');
        fetchEnrollments();
      } else {
        setEnrollErr(d.error || 'Failed to enroll.');
        showToast(d.error || 'Failed to enroll.', 'error');
      }
    } catch { setEnrollErr('Server error.'); showToast('Server error.', 'error'); }
  };

  const handleUpdateProgress = async (e) => {
    e.preventDefault(); setProgressMsg(''); setProgressErr('');
    try {
      const res = await fetch(`${BASE}/enrollments/${progressEnrollId}/progress`, {
        method: 'PUT', headers: getHeaders(token), body: JSON.stringify({ subModuleId: progressSubModId }),
      });
      const d = await res.json();
      if (res.ok || d.success) {
        setProgressMsg('Progress updated!');
        setProgressEnrollId(''); setProgressSubModId('');
        showToast('Progress updated!', 'success');
        fetchEnrollments();
      } else {
        setProgressErr(d.error || 'Failed to update.');
        showToast(d.error || 'Failed to update progress.', 'error');
      }
    } catch { setProgressErr('Server error.'); }
  };

  const handleCancelEnrollment = async (id) => {
    if (!window.confirm('Cancel enrollment in this course?')) return;
    try {
      const res = await fetch(`${BASE}/enrollments/${id}/cancel`, { method: 'PUT', headers: getHeaders(token) });
      const d = await res.json();
      if (res.ok || d.success) {
        setEnrolledCourses(prev => prev.filter(e => e._id !== id));
        showToast('Enrollment cancelled.', 'info');
      } else {
        showToast(d.error || 'Failed to cancel.', 'error');
      }
    } catch { showToast('Server error.', 'error'); }
  };

  /* Certificates */
  const handleGenerateCertificate = async (e) => {
    e.preventDefault();
    if (!selectedCertCourse) { showToast('Please select a completed course.', 'error'); return; }
    try {
      const res = await fetch(`${BASE}/certificates/generate`, {
        method: 'POST', headers: getHeaders(token), body: JSON.stringify({ courseId: selectedCertCourse }),
      });
      const d = await res.json();
      if (res.ok || d.success) {
        showToast('Certificate generated successfully!', 'success');
        setSelectedCertCourse('');
        fetchCertificates();
        setActiveTab('certificates');
      } else {
        showToast(d.error || 'Failed to generate certificate.', 'error');
      }
    } catch { showToast('Server error.', 'error'); }
  };

  /* Profile */
  const handleUpdateProfile = async (e) => {
    e.preventDefault(); setProfileMsg(''); setProfileErr(''); setIsUpdating(true);
    const res = await updateProfile(name, email);
    setIsUpdating(false);
    if (res.success) {
      setProfileMsg('Profile updated!');
      setIsEditing(false);
      showToast('Profile updated successfully!', 'success');
    } else {
      setProfileErr(res.message);
      showToast(res.message, 'error');
    }
  };

  const handleLogout = async () => { await logout(); navigate('/'); };

  if (loading) return (
    <div className="db-page">
      <div className="db-loading-screen">
        <div className="db-loading-spinner" />
        <p>Loading your dashboard...</p>
      </div>
    </div>
  );

  return (
    <div className="db-page">
      <ToastNotification toasts={toasts} onRemove={removeToast} />

      {/* Top Navbar — clean, centered tabs only */}
      <header className="db-topbar">
        <nav className="db-tabs">
          {TABS.map(tab => (
            <button
              key={tab}
              className={`db-tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {TAB_LABELS[tab]}
            </button>
          ))}
        </nav>
      </header>

      <main className="db-body">

        {/* ══════════ DASHBOARD OVERVIEW ══════════ */}
        {activeTab === 'dashboard' && (
          <div className="db-section container-sm">

            {/* Welcome Banner */}
            <div className="db-welcome-banner">
              <div className="db-welcome-content">
                <h1 className="db-welcome-title">Welcome back, {user?.name?.split(' ')[0] || 'Learner'}! 👋</h1>
                <p className="db-welcome-subtitle">Here's an overview of your learning journey.</p>
              </div>
              <div className="db-welcome-art">
                <div className="db-welcome-circle c1" />
                <div className="db-welcome-circle c2" />
                <div className="db-welcome-circle c3" />
              </div>
            </div>

            {/* Stats Grid */}
            <div className="db-stats-grid">
              <StatCard
                icon={<svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                value={totalEnrolled}
                label="Total Enrolled"
                color="linear-gradient(135deg, #667eea, #764ba2)"
                sublabel="courses"
              />
              <StatCard
                icon={<svg width="24" height="24" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2"/><path d="M12 6v6l4 2" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>}
                value={activeCourses.length}
                label="Active Courses"
                color="linear-gradient(135deg, #f093fb, #f5576c)"
                sublabel="in progress"
              />
              <StatCard
                icon={<svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" stroke="white" strokeWidth="2" strokeLinecap="round"/><path d="M22 4L12 14.01l-3-3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                value={completedCourses.length}
                label="Completed"
                color="linear-gradient(135deg, #4facfe, #00f2fe)"
                sublabel="courses"
              />
              <StatCard
                icon={<svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M18 20V10M12 20V4M6 20v-6" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>}
                value={`${overallCompletion}%`}
                label="Completion Rate"
                color="linear-gradient(135deg, #43e97b, #38f9d7)"
                sublabel="overall"
              />
              <StatCard
                icon={<svg width="24" height="24" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2"/><path d="M12 6v6l4 2" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>}
                value={`${estimatedHours}`}
                label="Est. Hours"
                color="linear-gradient(135deg, #fa709a, #fee140)"
                sublabel="learning time"
              />
              <StatCard
                icon={<svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M12 15l-2 5-7-14 19-7-7 19z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                value={certsEarned}
                label="Certificates"
                color="linear-gradient(135deg, #a18cd1, #fbc2eb)"
                sublabel="earned"
              />
            </div>

            {/* Profile Card */}
            <div className="db-profile-card">
              <div className="db-profile-header">
                <div className="db-profile-avatar-wrap">
                  <div className="db-profile-avatar-big">
                    {(user?.name || user?.email || 'U')[0].toUpperCase()}
                  </div>
                  <div>
                    <h3 className="db-profile-name">{user?.name || '—'}</h3>
                    <p className="db-profile-email">{user?.email || '—'}</p>
                  </div>
                </div>
                {!isEditing && (
                  <button onClick={() => setIsEditing(true)} className="db-btn db-btn-outline db-edit-profile-btn">
                    ✏️ Edit Profile
                  </button>
                )}
              </div>
              {isEditing && (
                <form onSubmit={handleUpdateProfile} className="db-edit-form">
                  <div className="db-form-group">
                    <label>Full Name</label>
                    <input value={name} onChange={e => setName(e.target.value)} required disabled={isUpdating} placeholder="Your full name" />
                  </div>
                  <div className="db-form-group">
                    <label>Email Address</label>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} required disabled={isUpdating} placeholder="your@email.com" />
                  </div>
                  {profileMsg && <p className="db-success">{profileMsg}</p>}
                  {profileErr && <p className="db-error">{profileErr}</p>}
                  <div className="db-form-btns--center">
                    <button type="submit" className="db-btn db-btn-purple" disabled={isUpdating}>
                      {isUpdating ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button type="button" className="db-btn db-btn-outline" onClick={() => setIsEditing(false)}>Cancel</button>
                  </div>
                </form>
              )}
            </div>

            {/* Registered Events Summary */}
            <div className="db-card-standard">
              <div className="db-events-header-row">
                <h3>Registered Events</h3>
                <button className="db-refresh-btn-blue" onClick={() => setActiveTab('events')}>View All Events →</button>
              </div>
              {tabLoading ? (
                <div className="db-spinner-wrap"><span className="db-spinner" /></div>
              ) : registeredEvents.length === 0 ? (
                <div className="db-empty-dashed-box">
                  <p>No registered events found. <button className="db-link-btn" onClick={() => setActiveTab('events')}>Browse events →</button></p>
                </div>
              ) : (
                <div className="db-event-list-rows">
                  {registeredEvents.slice(0, 3).map((reg, i) => {
                    const title = reg.name || reg.title || reg.eventId?.name || 'Event';
                    const date = reg.date || reg.eventId?.date || '';
                    const loc = reg.location || reg.eventId?.location || 'Online';
                    return (
                      <div className="db-simple-event-row" key={reg._id || i}>
                        <div className="db-row-info">
                          <span className="db-row-title">{title}</span>
                          <span className="db-row-meta">{date && `📅 ${formatDate(date)}`} {loc && `· 📍 ${loc}`}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ══════════ MY LEARNING ══════════ */}
        {activeTab === 'my-learning' && (
          <div className="db-section container-sm">
            <div className="db-my-learning-header">
              <div>
                <h2 className="db-page-title">My Learning</h2>
                <p className="db-subtitle-muted">Track your progress across all enrolled courses.</p>
              </div>
              <button className="db-browse-courses-btn" onClick={() => navigate('/courses')}>
                + Browse Courses
              </button>
            </div>

            {enrollmentsLoading ? (
              <div className="db-spinner-wrap"><span className="db-spinner" /></div>
            ) : enrolledCourses.length === 0 ? (
              <div className="db-empty-learning-box">
                <div className="db-empty-learning-icon">📚</div>
                <h3>No courses enrolled yet</h3>
                <p>Start your learning journey by enrolling in a course from our catalog.</p>
                <button className="db-btn db-btn-purple" onClick={() => navigate('/courses')}>
                  Browse Course Catalog
                </button>
              </div>
            ) : (
              <div className="db-learning-grid">
                {enrolledCourses.map((enrollment, idx) => {
                  const course = enrollment.courseId || {};
                  const progress = enrollment.progressPercentage || enrollment.progress || 0;
                  const isCompleted = progress === 100;
                  const isStarted = progress > 0;
                  const statusLabel = isCompleted ? 'Completed' : isStarted ? 'In Progress' : 'Not Started';
                  const statusClass = isCompleted ? 'status-completed' : isStarted ? 'status-progress' : 'status-new';
                  const courseId = course._id || course.id || enrollment.courseId;
                  const gradient = COURSE_GRADIENTS[idx % COURSE_GRADIENTS.length];

                  return (
                    <div key={enrollment._id} className="db-learning-card">
                      {/* Thumbnail */}
                      <div className="db-learning-thumb" style={{ background: gradient }}>
                        <div className="db-learning-thumb-icon">📖</div>
                        <span className={`db-learning-badge ${statusClass}`}>{statusLabel}</span>
                      </div>

                      {/* Card Body */}
                      <div className="db-learning-body">
                        <h4 className="db-learning-title">{course.name || 'Course'}</h4>
                        <div className="db-learning-meta">
                          <span>📅 Enrolled: {formatDate(enrollment.enrolledAt || enrollment.createdAt)}</span>
                          {course.instructor && <span>👨‍🏫 {course.instructor}</span>}
                        </div>

                        {/* Progress Bar */}
                        <div className="db-learning-progress-section">
                          <div className="db-learning-progress-labels">
                            <span>Progress</span>
                            <span className="db-learning-pct" style={{
                              color: isCompleted ? '#10b981' : isStarted ? '#3b82f6' : '#9ca3af'
                            }}>{progress}%</span>
                          </div>
                          <div className="db-learning-bar-bg">
                            <div
                              className="db-learning-bar-fill"
                              style={{
                                width: `${progress}%`,
                                background: isCompleted
                                  ? 'linear-gradient(90deg, #10b981, #34d399)'
                                  : isStarted
                                    ? 'linear-gradient(90deg, #3b82f6, #60a5fa)'
                                    : '#e5e7eb'
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="db-learning-footer">
                        {isCompleted ? (
                          <button
                            className="db-learning-cert-btn"
                            onClick={() => { setSelectedCertCourse(courseId); setActiveTab('certificates'); }}
                          >
                            🏆 Get Certificate
                          </button>
                        ) : (
                          <button
                            className="db-learning-continue-btn"
                            onClick={() => navigate(`/player/${courseId}`)}
                          >
                            {isStarted ? '▶ Continue Learning' : '▶ Start Learning'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ══════════ HIERARCHY ══════════ */}
        {activeTab === 'hierarchy' && (
          <div className="db-section container-sm">
            <div className="db-breadcrumb-container">
              <span className="db-breadcrumb-chip">
                🗂 Catalog
                {selectedDept && <> / <span className="bc-name">{departments.find(d => d._id === selectedDept)?.name}</span></>}
                {selectedCat && <> / <span className="bc-name">{categories.find(c => c._id === selectedCat)?.name}</span></>}
                {selectedDomain && <> / <span className="bc-name">{domains.find(d => d._id === selectedDomain)?.name}</span></>}
              </span>
            </div>

            <div className="db-hierarchy-header-row">
              <div className="db-hierarchy-title-group">
                <span className="db-hier-main-icon">🏛</span>
                <div>
                  <div className="db-hier-title-flex">
                    <h2 className="db-hier-heading">All Departments</h2>
                    <span className="db-department-badge">DEPARTMENT</span>
                  </div>
                  <span className="db-departments-count-label">{departments.length} departments found</span>
                </div>
              </div>
              <button className="db-refresh-btn-blue" onClick={() => { setSelectedDept(null); setCategories([]); setDomains([]); setTracks([]); setActiveTab('hierarchy'); }}>
                🔄 Refresh
              </button>
            </div>

            {tabLoading ? (
              <div className="db-spinner-wrap"><span className="db-spinner" /></div>
            ) : tabError ? (
              <p className="db-error">{tabError}</p>
            ) : (
              <>
                <div className="db-departments-grid">
                  {departments.map((dept, i) => {
                    const gradientIndex = i % 4;
                    return (
                      <div key={dept._id || i} className={`dept-card ${selectedDept === dept._id ? 'selected' : ''}`} onClick={() => loadCategories(dept._id)}>
                        <div className={`dept-card-top gradient-${gradientIndex}`}>
                          <span className="dept-badge">DEPARTMENT</span>
                          <div className="dept-card-icon">🏛</div>
                        </div>
                        <div className="dept-card-bottom">
                          <h3 className="dept-card-title">{dept.name}</h3>
                          <p className="dept-card-desc">{dept.description || 'No description available.'}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {categories.length > 0 && (
                  <div className="db-hier-sublevel">
                    <h3 className="db-hier-sub-heading">📂 Categories</h3>
                    <div className="db-hier-chips-row">
                      {categories.map(cat => (
                        <button key={cat._id} className={`db-hier-chip ${selectedCat === cat._id ? 'chip-active' : ''}`} onClick={() => loadDomains(cat._id)}>
                          {cat.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {domains.length > 0 && (
                  <div className="db-hier-sublevel">
                    <h3 className="db-hier-sub-heading">🔷 Domains</h3>
                    <div className="db-hier-chips-row">
                      {domains.map(dom => (
                        <button key={dom._id} className={`db-hier-chip ${selectedDomain === dom._id ? 'chip-active' : ''}`} onClick={() => loadTracks(dom._id)}>
                          {dom.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {tracks.length > 0 && (
                  <div className="db-hier-sublevel">
                    <h3 className="db-hier-sub-heading">🛤 Tracks</h3>
                    <div className="db-hier-chips-row">
                      {tracks.map(tr => (
                        <button key={tr._id} className={`db-hier-chip ${selectedTrackId === tr._id ? 'chip-active' : ''}`} onClick={() => { setActiveTab('content'); loadCourses(tr._id); }}>
                          {tr.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ══════════ CONTENT ══════════ */}
        {activeTab === 'content' && (
          <div className="db-section container-sm">
            <div className="db-card-standard">
              <h2 className="db-page-title-base">Content Library</h2>
              <p className="db-subtitle-muted">Select a track from the Hierarchy tab to browse courses.</p>
              {courses.length === 0 ? (
                <div className="db-empty-dashed-box">
                  <p>No courses found. Browse a track in Hierarchy to load courses here.</p>
                </div>
              ) : (
                <div className="db-courses-content-grid">
                  {courses.map(course => (
                    <div key={course._id} className="db-content-course-card">
                      <h4 className="dcc-title">{course.name}</h4>
                      <p className="dcc-desc">{course.description || 'No description.'}</p>
                      <div className="dcc-meta-row">
                        {course.duration && <span>⏱ {course.duration}</span>}
                        {course.instructor && <span>👨‍🏫 {course.instructor}</span>}
                        {course.status && <span className={`dcc-status dcc-status--${course.status}`}>{course.status}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ══════════ ENROLLMENTS ══════════ */}
        {activeTab === 'enrollments' && (
          <div className="db-section container-sm">
            <div className="db-card-standard">
              <h2 className="db-enrollment-heading">Enrollments</h2>
              <p className="db-enrollment-subtitle">Manage course enrollments and track progress</p>

              <div className="db-enrollment-form-block">
                <h3 className="db-block-container-title">Enroll in a Course</h3>
                <form onSubmit={handleEnroll} className="db-inner-aligned-form">
                  <div className="db-input-field-stack">
                    <label className="db-custom-input-label">Course ID</label>
                    <input className="db-form-text-input" placeholder="Enter course ID" value={enrollCourseId} onChange={e => setEnrollCourseId(e.target.value)} required />
                  </div>
                  <div className="db-form-center-btn">
                    <button type="submit" className="db-action-btn-purple-solid">ENROLL NOW</button>
                  </div>
                </form>
                {enrollMsg && <p className="db-success db-msg-center">{enrollMsg}</p>}
                {enrollErr && <p className="db-error db-msg-center">{enrollErr}</p>}
              </div>

              <div className="db-enrollment-form-block">
                <h3 className="db-block-container-title">Update Progress</h3>
                <form onSubmit={handleUpdateProgress} className="db-inner-aligned-form">
                  <div className="db-inputs-row-split">
                    <div className="db-input-field-stack flex-1">
                      <label className="db-custom-input-label">Enrollment ID</label>
                      <input className="db-form-text-input" placeholder="Enrollment ID" value={progressEnrollId} onChange={e => setProgressEnrollId(e.target.value)} required />
                    </div>
                    <div className="db-input-field-stack flex-1">
                      <label className="db-custom-input-label">Sub-Module ID</label>
                      <input className="db-form-text-input" placeholder="Sub-module ID" value={progressSubModId} onChange={e => setProgressSubModId(e.target.value)} required />
                    </div>
                  </div>
                  <div className="db-form-center-btn">
                    <button type="submit" className="db-action-btn-purple-solid">UPDATE PROGRESS</button>
                  </div>
                </form>
                {progressMsg && <p className="db-success db-msg-center">{progressMsg}</p>}
                {progressErr && <p className="db-error db-msg-center">{progressErr}</p>}
              </div>

              <div className="db-my-enrollments-list-section">
                <div className="db-enroll-list-header">
                  <h3 className="db-block-container-title" style={{ margin: 0 }}>My Enrollments</h3>
                  <span className="db-enroll-count-badge">{enrolledCourses.length}</span>
                </div>
                {enrollmentsLoading ? (
                  <div className="db-spinner-wrap"><span className="db-spinner" /></div>
                ) : enrolledCourses.length === 0 ? (
                  <div className="db-empty-dashed-box-spaced">
                    <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: 12 }}>📚</span>
                    <p>No enrollments yet. Enroll in a course above to get started.</p>
                  </div>
                ) : (
                  <div className="db-enrollment-cards-grid">
                    {enrolledCourses.map((enrollment) => {
                      const course = enrollment.courseId || {};
                      const progress = enrollment.progressPercentage || 0;
                      const statusColor = progress === 100 ? '#10b981' : progress > 0 ? '#f59e0b' : '#6b7280';
                      const statusLabel = progress === 100 ? 'Completed' : progress > 0 ? 'In Progress' : 'Not Started';
                      return (
                        <div key={enrollment._id} className="db-enroll-card">
                          <div className="db-enroll-card-top">
                            <div className="db-enroll-card-icon">📘</div>
                            <div className="db-enroll-card-info">
                              <h4 className="db-enroll-card-title">{course.name || 'Course Title'}</h4>
                              <div className="db-enroll-card-meta">
                                {course.duration && <span className="db-meta-pill">⏱ {course.duration}</span>}
                                {course.instructor && <span className="db-meta-pill">👨‍🏫 {course.instructor}</span>}
                              </div>
                            </div>
                            <span className="db-enroll-status-dot" style={{ background: statusColor }} title={statusLabel} />
                          </div>
                          <div className="db-enroll-progress-section">
                            <div className="db-progress-labels">
                              <span className="db-progress-label-text">Progress</span>
                              <span className="db-progress-pct" style={{ color: statusColor }}>{progress}%</span>
                            </div>
                            <div className="db-progress-track-bg">
                              <div className="db-progress-track-fill" style={{ width: `${progress}%`, background: statusColor }} />
                            </div>
                            <span className="db-progress-status-text" style={{ color: statusColor }}>{statusLabel}</span>
                          </div>
                          <div className="db-enroll-card-footer">
                            <span className="db-enroll-id-label">ID: {String(enrollment._id).slice(-8).toUpperCase()}</span>
                            <button onClick={() => handleCancelEnrollment(enrollment._id)} className="db-btn-cancel-red">
                              Cancel Enrollment
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ══════════ CERTIFICATES ══════════ */}
        {activeTab === 'certificates' && (
          <div className="db-section container-sm">
            <div className="db-card-standard">
              <div className="db-cert-main-header-row">
                <div>
                  <h2 className="db-cert-main-title">My Certificates</h2>
                  <span className="db-cert-earned-subtitle">{certificates.length} certificate(s) earned</span>
                </div>
                <button className="db-refresh-btn-black" onClick={fetchCertificates}>🔄 REFRESH</button>
              </div>

              <div className="db-certificate-generator-block">
                <h3 className="db-block-container-title">Generate New Certificate</h3>
                <p className="db-generator-instruction">Course progress must be 100% to generate a certificate.</p>
                <form onSubmit={handleGenerateCertificate} className="db-cert-generator-form">
                  <div className="db-input-field-stack">
                    <label className="db-custom-input-label">Select Completed Course</label>
                    <select className="db-form-select-dropdown" value={selectedCertCourse} onChange={e => setSelectedCertCourse(e.target.value)}>
                      <option value="">-- Select Course --</option>
                      {enrolledCourses.filter(e => e.progressPercentage === 100).map(c => (
                        <option key={c._id} value={c.courseId?._id}>{c.courseId?.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="db-form-center-btn" style={{ marginTop: 8 }}>
                    <button type="submit" className="db-action-btn-purple-solid-large">GENERATE CERTIFICATE</button>
                  </div>
                </form>
              </div>

              {tabLoading ? (
                <div className="db-spinner-wrap"><span className="db-spinner" /></div>
              ) : certificates.length === 0 ? (
                <div className="db-empty-dashed-box-tall">
                  <span className="trophy-display-icon">🏆</span>
                  <h4 className="db-empty-title-dark">No certificates yet</h4>
                  <p className="db-empty-desc-sub">Complete a course with 100% progress to earn a certificate.</p>
                </div>
              ) : (
                <div className="db-certificates-rendered-grid">
                  {certificates.map((cert) => (
                    <div key={cert._id || cert.id} className="db-cert-rendered-card">
                      <div className="db-cert-badge-top">🎓</div>
                      <h4>Certificate of Completion</h4>
                      <p>Awarded for completing <strong>{cert.courseId?.name || 'Course'}</strong></p>
                      <span className="db-cert-string-id">ID: {String(cert._id).toUpperCase()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ══════════ EVENTS ══════════ */}
        {activeTab === 'events' && (
          <div className="db-section container-sm">
            <div className="events-page">
              <div className="events-header">
                <h2>Upcoming Events</h2>
                <p>Explore workshops, conferences, hackathons and seminars.</p>
              </div>

              {loadingEvents ? (
                <div className="db-spinner-wrap"><span className="db-spinner" /></div>
              ) : events.length === 0 ? (
                <div className="db-empty-dashed-box">
                  <p>No events available right now. Check back soon!</p>
                </div>
              ) : (
                <div className="events-grid">
                  {events.map((event, index) => (
                    <div className="event-card-v2" key={event._id}>
                      <div className="event-card-header" style={{ background: EVENT_GRADIENTS[index % EVENT_GRADIENTS.length] }}>
                        <div className="event-geom-overlay">
                          <div className="event-geom-grid"></div>
                          <div className="event-geom-square"></div>
                          <div className="event-geom-triangle">
                            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                              <polygon points="50,5 100,95 0,95" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="4" />
                            </svg>
                          </div>
                          <div className="event-geom-circles">
                            <div className="event-circle c1"></div>
                            <div className="event-circle c2"></div>
                            <div className="event-circle c3"></div>
                            <div className="event-circle c4"></div>
                          </div>
                        </div>
                      </div>
                      <div className="event-card-body">
                        <h3 className="event-card-title">{event.title || event.name}</h3>
                        <div className="event-card-date">
                          <span className="event-calendar-icon">📅</span>
                          <span className="event-date-text">{formatDate(event.date) || 'TBA'}</span>
                        </div>
                        {event.location && (
                          <div className="event-card-location">
                            <span className="event-location-icon">📍</span>
                            <span className="event-location-text">{event.location}</span>
                          </div>
                        )}
                        <p className="event-card-description">
                          {event.description || 'Join this exciting event and connect with industry professionals.'}
                        </p>
                        <button className="event-btn-register" onClick={() => registerEvent(event._id)}>
                          Register Now
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="my-events-section">
                <h2>My Registered Events <span className="my-events-count">({registeredEvents.length})</span></h2>
                {registeredEvents.length === 0 ? (
                  <div className="db-empty-dashed-box">
                    <p>You haven't registered for any events yet.</p>
                  </div>
                ) : (
                  <div className="registered-grid">
                    {registeredEvents.map((event, i) => (
                      <div key={event._id || i} className="registered-card">
                        <h4>{event.title || event.name || event.eventId?.name || 'Event'}</h4>
                        <p>📅 {formatDate(event.date || event.eventId?.date)}</p>
                        <p>📍 {event.location || event.eventId?.location || 'Online'}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default Dashboard;