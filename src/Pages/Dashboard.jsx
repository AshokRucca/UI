import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import apiConfig, { getHeaders } from '../services/api';
import './Dashboard.css';

/* ── Helpers ── */
const formatDate = (d) => {
  if (!d) return 'N/A';
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const BASE = 'https://brillon-tasks-1.onrender.com/api/v1';

const TABS = ['dashboard', 'hierarchy', 'content', 'enrollments', 'certificates', 'events'];
const TAB_LABELS = {
  dashboard: 'Dashboard',
  hierarchy: 'Hierarchy',
  content: 'Content',
  enrollments: 'Enrollments',
  certificates: 'Certificates',
  events: 'Events',
};

const EVENT_IMAGES = [
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
  "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800",
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800",
  "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800",
  "https://images.unsplash.com/photo-1515169067868-5387ec356754?w=800",
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800",
];

/* ================================================================
   MAIN COMPONENT
   ================================================================ */
const Dashboard = () => {
  const { user, token, loading, logout, updateProfile } = useContext(AuthContext);
  const navigate = useNavigate();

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

  /* ── Enrollments ── */
  const [enrolledCourses, setEnrolledCourses] = useState([]);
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

  /* Tab data loader */
  useEffect(() => {
    if (!token) return;
    const go = async () => {
      setTabLoading(true);
      setTabError('');
      try {
        if (activeTab === 'dashboard') {
          const res = await fetch(`${BASE}/user/my-events`, { headers: { Authorization: `Bearer ${token}` } });
          const d = await res.json();
          setRegisteredEvents(d.events || d.registrations || []);
        } else if (activeTab === 'hierarchy') {
          const res = await fetch(`${BASE}/hierarchy/departments`, { headers: getHeaders(token) });
          const d = await res.json();
          setDepartments(d.departments || d.data || (Array.isArray(d) ? d : []));
        } else if (activeTab === 'enrollments') {
          const res = await fetch(`${BASE}/enrollments/me`, { headers: getHeaders(token) });
          const d = await res.json();
          setEnrolledCourses(d.enrollments || (Array.isArray(d.data) ? d.data : Array.isArray(d) ? d : []));
        } else if (activeTab === 'certificates') {
          const res = await fetch(`${BASE}/certificates/me`, { headers: getHeaders(token) });
          const d = await res.json();
          setCertificates(d.certificates || (Array.isArray(d.data) ? d.data : Array.isArray(d) ? d : []));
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
      if (res.ok) { alert('Successfully Registered!'); fetchMyEvents(); }
      else alert(d.message || 'Registration Failed');
    } catch { alert('Server Error'); }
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
      if (res.ok || d.success) { setEnrollMsg('Enrolled successfully!'); setEnrollCourseId(''); }
      else setEnrollErr(d.error || 'Failed to enroll.');
    } catch { setEnrollErr('Server error.'); }
  };
  const handleUpdateProgress = async (e) => {
    e.preventDefault(); setProgressMsg(''); setProgressErr('');
    try {
      const res = await fetch(`${BASE}/enrollments/${progressEnrollId}/progress`, {
        method: 'PUT', headers: getHeaders(token), body: JSON.stringify({ subModuleId: progressSubModId }),
      });
      const d = await res.json();
      if (res.ok || d.success) { setProgressMsg('Progress updated!'); setProgressEnrollId(''); setProgressSubModId(''); }
      else setProgressErr(d.error || 'Failed to update.');
    } catch { setProgressErr('Server error.'); }
  };
  const handleCancelEnrollment = async (id) => {
    if (!window.confirm('Cancel enrollment in this course?')) return;
    try {
      const res = await fetch(`${BASE}/enrollments/${id}/cancel`, { method: 'PUT', headers: getHeaders(token) });
      const d = await res.json();
      if (res.ok || d.success) setEnrolledCourses(prev => prev.filter(e => e._id !== id));
      else alert(d.error || 'Failed.');
    } catch { alert('Server error.'); }
  };

  /* Certificates */
  const handleGenerateCertificate = async (e) => {
    e.preventDefault();
    if (!selectedCertCourse) { alert('Please select a completed course.'); return; }
    try {
      const res = await fetch(`${BASE}/certificates/generate`, {
        method: 'POST', headers: getHeaders(token), body: JSON.stringify({ courseId: selectedCertCourse }),
      });
      const d = await res.json();
      if (res.ok || d.success) { alert('Certificate generated!'); setSelectedCertCourse(''); setActiveTab('certificates'); }
      else alert(d.error || 'Failed to generate.');
    } catch { alert('Server error.'); }
  };

  /* Profile */
  const handleUpdateProfile = async (e) => {
    e.preventDefault(); setProfileMsg(''); setProfileErr(''); setIsUpdating(true);
    const res = await updateProfile(name, email);
    setIsUpdating(false);
    if (res.success) { setProfileMsg('Profile updated!'); setIsEditing(false); }
    else setProfileErr(res.message);
  };

  const handleLogout = async () => { await logout(); navigate('/'); };

  if (loading) return <div className="db-page"><div className="db-loading"><div className="db-spinner" /></div></div>;

  return (
    <div className="db-page">

      {/* Top Navbar */}
      <header className="db-topbar">
        <span className="db-brand"></span>
        <nav className="db-tabs">
          {TABS.map(tab => (
            <button key={tab} className={`db-tab-btn ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
              {TAB_LABELS[tab]}
            </button>
          ))}
        </nav>
        <button className="db-logout-btn" onClick={handleLogout}>Logout</button>
      </header>

      <main className="db-body">

        {/* ══════════ DASHBOARD ══════════ */}
        {activeTab === 'dashboard' && (
          <div className="db-section container-sm">
            <h2 className="db-page-title">My Dashboard</h2>

            <div className="db-profile-card">
              <div className="db-profile-header">
                <span className="db-pi-label">👤 PROFILE</span>
              </div>
              {!isEditing ? (
                <div className="db-profile-body">
                  <div className="db-profile-row">
                    <span className="db-pl">EMAIL:</span>
                    <span className="db-pv">{user?.email || '—'}</span>
                  </div>
                  <div className="db-profile-row">
                    <span className="db-pl">NAME:</span>
                    <span className="db-pv">{user?.name || '—'}</span>
                  </div>
                  <div className="db-form-btns--center" style={{ justifyContent: 'flex-start' }}>
                    <button onClick={() => setIsEditing(true)} className="db-btn db-btn-outline">Edit Profile</button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleUpdateProfile} className="db-edit-form">
                  <div className="db-form-group">
                    <label>Full Name</label>
                    <input value={name} onChange={e => setName(e.target.value)} required disabled={isUpdating} />
                  </div>
                  <div className="db-form-group">
                    <label>Email Address</label>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} required disabled={isUpdating} />
                  </div>
                  {profileMsg && <p className="db-success">{profileMsg}</p>}
                  {profileErr && <p className="db-error">{profileErr}</p>}
                  <div className="db-form-btns--center">
                    <button type="submit" className="db-btn db-btn-purple" disabled={isUpdating}>Save Changes</button>
                    <button type="button" className="db-btn db-btn-outline" onClick={() => setIsEditing(false)}>Cancel</button>
                  </div>
                </form>
              )}
            </div>

            <div className="db-card-standard">
              <div className="db-events-header-row">
                <h3>Your Registered Events</h3>
                <button className="db-refresh-btn-blue" onClick={() => setActiveTab('events')}>🔄 Refresh</button>
              </div>
              {tabLoading ? (
                <div className="db-spinner-wrap"><span className="db-spinner" /></div>
              ) : tabError ? (
                <p className="db-error">{tabError}</p>
              ) : registeredEvents.length === 0 ? (
                <div className="db-empty-dashed-box">
                  <p>No registered events found. Register for an event to see it here.</p>
                </div>
              ) : (
                <div className="db-event-list-rows">
                  {registeredEvents.map((reg, i) => {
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
                    // Cycle through the 4 gradients based on index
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
                {tabLoading ? (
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
                <button className="db-refresh-btn-black" onClick={() => setActiveTab('certificates')}>🔄 REFRESH</button>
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
                  {events.map((event, index) => {
                    const imageSrc = EVENT_IMAGES[index % EVENT_IMAGES.length];
                    return (
                      <div className="event-card-modern" key={event._id}>
                        <div className="event-card-top" style={{ backgroundImage: `url(${imageSrc})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
                          <span className="event-badge">{event.category || 'EVENT'}</span>
                        </div>
                        <div className="event-card-bottom">
                          <h3>{event.title || event.name}</h3>
                          <p className="event-desc">
                            {event.description ? event.description.slice(0, 100) : 'Join this exciting event.'}
                          </p>
                          <div className="event-meta">📅 {formatDate(event.date)}</div>
                          <div className="event-meta">📍 {event.location || 'Online'}</div>
                          <button className="event-register-btn" onClick={() => registerEvent(event._id)}>
                            Register Now
                          </button>
                        </div>
                      </div>
                    );
                  })}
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