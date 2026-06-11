import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import apiConfig, { getHeaders } from '../services/api';
import ToastNotification, { useToast } from '../Components/ToastNotification';
import './Courses.css';
import { departmentData } from '../services/courseHierarchyData';

// ── Forward exports for compatibility with CourseDetails.jsx ──────────────────
import { coursesData as hierarchyCoursesData, getCourseImage as getHierarchyImage } from '../services/courseHierarchyData';
export const getCourseImage = getHierarchyImage;
export const coursesData = hierarchyCoursesData;

// ── Constants ─────────────────────────────────────────────────────────────────
const BASE = 'https://brillon-tasks-1.onrender.com/api/v1';

const getIcon = (id) => {
  const iconMap = {
    technical: '💻',
    'non-technical': '🎨',
    'web-development': '🌐',
    'data-science': '📊',
    'artificial-intelligence': '🤖',
    'cloud-computing': '☁️',
    'cyber-security': '🛡️',
    'communication-skills': '💬',
    'aptitude-training': '🧠',
    'personality-development': '👔',
    'interview-preparation': '🤝',
    'soft-skills': '🌟',
    'front-end': '🎨',
    'back-end': '⚙️',
  };
  return iconMap[id] || '📚';
};

// ── Geometric card overlay (design element) ───────────────────────────────────
const GeometricOverlay = () => (
  <div className="card-geom-overlay">
    <div className="geom-grid" />
    <div className="geom-square" />
    <div className="geom-triangle" />
    <div className="geom-circles">
      <div className="circle-layer c1" />
      <div className="circle-layer c2" />
      <div className="circle-layer c3" />
      <div className="circle-layer c4" />
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
//  MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
const Courses = () => {
  const { token } = useContext(AuthContext);
  const navigate   = useNavigate();
  const location   = useLocation();
  const { toasts, showToast, removeToast } = useToast();

  // ── Navigation state ──────────────────────────────────────────────────────
  const [navPath, setNavPath] = useState([]);

  // ── Enrollment state ──────────────────────────────────────────────────────
  //   enrollingIds   : { [frontendTrackId]: 'loading' | 'enrolled' | null }
  //   trackCourseMap : { [frontendTrackId]: backendCourseId (_id) }
  //   enrolledList   : raw /enrollments/me response items
  const [enrolledList,   setEnrolledList]   = useState([]);
  const [enrollingIds,   setEnrollingIds]   = useState({});
  const trackCourseMap = useRef({});   // cache: slug → real _id, survives re-renders

  // ── Restore breadcrumb path from router state ─────────────────────────────
  useEffect(() => {
    if (location.state?.restorePath) {
      setNavPath(location.state.restorePath);
    }
  }, [location.state]);

  // ── Fetch /enrollments/me and sync enrolled UI state ─────────────────────
  const fetchEnrollments = useCallback(async () => {
    if (!token) return;
    try {
      const res  = await fetch(`${BASE}/enrollments/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (!res.ok) {
        // 401 / 403 — silently skip (user may have navigated before auth settled)
        if (res.status === 401 || res.status === 403) return;
        console.warn('[Enrollments] fetch failed:', res.status, data);
        return;
      }

      const list = data.enrollments || data.data || [];
      setEnrolledList(list);

      // Build enrolled-state map:
      // The backend courseId can be an object { _id } or a plain string
      const stateMap = {};
      list.forEach(e => {
        const cid = e.courseId?._id || e.courseId?.id || e.courseId;
        if (cid) stateMap[String(cid)] = 'enrolled';
      });

      // Also seed into the trackCourseMap reverse index so previously enrolled
      // tracks show the correct button state even before the user clicks anything
      // (requires that course names/slugs were stored at enroll time — best-effort)
      setEnrollingIds(prev => {
        const next = { ...prev };
        // For each frontend track slug already in the cache, check if its
        // resolved _id appears in stateMap
        Object.entries(trackCourseMap.current).forEach(([slug, cid]) => {
          if (stateMap[String(cid)]) {
            next[slug] = 'enrolled';
          }
        });
        return next;
      });

    } catch (err) {
      console.error('[Enrollments] network error:', err);
    }
  }, [token]);

  useEffect(() => { fetchEnrollments(); }, [fetchEnrollments]);

  // ── Core: resolve backend course _id from a frontend track slug ───────────
  //
  //  Root cause of the 404:
  //    track.id  = 'front-end'          ← frontend slug (NOT a MongoDB _id)
  //    POST /enrollments { courseId: 'front-end' }  →  404
  //
  //  Fix:
  //    GET /content/courses?trackId=<slug>  →  courses[0]._id  (real _id)
  //    POST /enrollments { courseId: courses[0]._id }  →  201 ✅
  //
  const resolveCourseId = async (trackSlug) => {
    // Return from cache if already resolved
    if (trackCourseMap.current[trackSlug]) {
      console.debug(`[CourseId] cache hit for "${trackSlug}" →`, trackCourseMap.current[trackSlug]);
      return trackCourseMap.current[trackSlug];
    }

    console.debug(`[CourseId] fetching courses for trackId="${trackSlug}" …`);
    const url = `${BASE}/content/courses?trackId=${encodeURIComponent(trackSlug)}`;
    console.debug(`[CourseId] GET ${url}`);

    const res  = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();

    console.debug(`[CourseId] response status=${res.status}`, data);

    if (!res.ok) {
      if (res.status === 401) throw new Error('UNAUTHORIZED');
      if (res.status === 403) throw new Error('FORBIDDEN');
      if (res.status === 404) throw new Error('TRACK_NOT_FOUND');
      throw new Error(data.error || `HTTP ${res.status}`);
    }

    const courses = data.courses || data.data || data || [];
    if (!Array.isArray(courses) || courses.length === 0) {
      throw new Error('NO_COURSES');
    }

    const courseId = courses[0]._id || courses[0].id;
    if (!courseId) throw new Error('COURSE_ID_MISSING');

    console.debug(`[CourseId] resolved "${trackSlug}" → "${courseId}"`);
    trackCourseMap.current[trackSlug] = courseId;   // cache it
    return courseId;
  };

  // ── Enroll Now handler ────────────────────────────────────────────────────
  const handleEnrollTrack = async (e, trackSlug) => {
    e.stopPropagation();   // prevent card-click navigation

    if (!token) {
      showToast('Please log in to enroll in a course.', 'info');
      navigate('/login');
      return;
    }

    const currentState = enrollingIds[String(trackSlug)];
    if (currentState === 'enrolled') {
      showToast('You are already enrolled in this course.', 'info');
      return;
    }
    if (currentState === 'loading') return;

    // --- Enter loading state ---
    setEnrollingIds(prev => ({ ...prev, [trackSlug]: 'loading' }));
    console.group(`[Enroll] Track slug="${trackSlug}"`);

    try {
      // STEP 1: Resolve the real backend course _id
      const courseId = await resolveCourseId(trackSlug);
      console.debug(`[Enroll] Using courseId="${courseId}" for enrollment`);

      // STEP 2: POST /enrollments with the real _id
      const enrollUrl = `${BASE}/enrollments`;
      const payload   = { courseId };
      console.debug(`[Enroll] POST ${enrollUrl}`, payload);

      const res  = await fetch(enrollUrl, {
        method:  'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      console.debug(`[Enroll] response status=${res.status}`, data);

      // ── Success ──────────────────────────────────────────────────────────
      if (res.status === 201 || res.ok || data.success) {
        setEnrollingIds(prev => ({ ...prev, [trackSlug]: 'enrolled' }));
        showToast('🎉 Successfully enrolled! Start learning now.', 'success');
        fetchEnrollments();   // sync dashboard stats
        console.debug('[Enroll] ✅ Success');
        return;
      }

      // ── API-level errors ─────────────────────────────────────────────────
      const errMsg = data.error || data.message || '';

      if (res.status === 409 || errMsg.toLowerCase().includes('already')) {
        // Already enrolled (409 Conflict or matching message)
        setEnrollingIds(prev => ({ ...prev, [trackSlug]: 'enrolled' }));
        showToast('You are already enrolled in this course.', 'info');
        return;
      }

      if (res.status === 400) {
        showToast(`Validation error: ${errMsg || 'Invalid course ID.'}`, 'error');
        setEnrollingIds(prev => ({ ...prev, [trackSlug]: null }));
        return;
      }

      if (res.status === 401) {
        showToast('Session expired. Please log in again.', 'error');
        navigate('/login');
        return;
      }

      if (res.status === 403) {
        showToast('You do not have permission to enroll in this course.', 'error');
        setEnrollingIds(prev => ({ ...prev, [trackSlug]: null }));
        return;
      }

      if (res.status === 404) {
        showToast('Course not found on the server. Please contact support.', 'error');
        setEnrollingIds(prev => ({ ...prev, [trackSlug]: null }));
        return;
      }

      if (res.status >= 500) {
        showToast('Server error. Please try again in a moment.', 'error');
        setEnrollingIds(prev => ({ ...prev, [trackSlug]: null }));
        return;
      }

      // Fallback for any other non-OK status
      showToast(errMsg || 'Failed to enroll. Please try again.', 'error');
      setEnrollingIds(prev => ({ ...prev, [trackSlug]: null }));

    } catch (err) {
      console.error('[Enroll] caught error:', err.message);

      // ── Error from resolveCourseId ────────────────────────────────────────
      if (err.message === 'UNAUTHORIZED') {
        showToast('Session expired. Please log in again.', 'error');
        navigate('/login');
      } else if (err.message === 'FORBIDDEN') {
        showToast('Access denied. Please contact support.', 'error');
      } else if (err.message === 'TRACK_NOT_FOUND') {
        showToast('This course track could not be found on the server.', 'error');
      } else if (err.message === 'NO_COURSES') {
        showToast('No courses are available under this track yet.', 'info');
      } else if (err.message === 'COURSE_ID_MISSING') {
        showToast('Course data is incomplete. Please contact support.', 'error');
      } else {
        // Network failure or unexpected error
        showToast('Network error. Check your connection and try again.', 'error');
      }

      setEnrollingIds(prev => ({ ...prev, [trackSlug]: null }));
    } finally {
      console.groupEnd();
    }
  };

  // ── Progress helpers ──────────────────────────────────────────────────────
  //  Cross-reference enrollment list with both the cached _id AND the slug
  const getTrackProgress = (trackSlug) => {
    const resolvedId = trackCourseMap.current[trackSlug];
    const found = enrolledList.find(e => {
      const cid = e.courseId?._id || e.courseId?.id || e.courseId;
      return (
        String(cid) === String(trackSlug) ||
        (resolvedId && String(cid) === String(resolvedId))
      );
    });
    return found ? (found.progressPercentage || found.progress || 0) : null;
  };

  const getCategoryEnrollmentInfo = (catObj) => {
    const allTracks = [];
    if (catObj.domains) {
      catObj.domains.forEach(d => allTracks.push(...d.tracks));
    } else if (catObj.tracks) {
      allTracks.push(...catObj.tracks);
    }
    let enrolledCount = 0;
    let totalProgress = 0;
    allTracks.forEach(track => {
      const prog = getTrackProgress(track.id);
      if (prog !== null) { enrolledCount++; totalProgress += prog; }
    });
    if (enrolledCount === 0) return null;
    return { count: enrolledCount, progress: Math.round(totalProgress / enrolledCount) };
  };

  // ── Navigation helpers ────────────────────────────────────────────────────
  const handleBreadcrumbClick = (index) => {
    if (index === -1) setNavPath([]);
    else setNavPath(navPath.slice(0, index + 1));
  };

  const currentDeptId    = navPath[0];
  const currentCatId     = navPath[1];
  const currentDomainId  = navPath[2];

  const currentDeptObj   = departmentData.find(d => d.id === currentDeptId);
  const categoriesList   = currentDeptObj ? currentDeptObj.categories : [];
  const currentCatObj    = categoriesList.find(c => c.id === currentCatId);
  const hasDomains       = currentCatObj && !!currentCatObj.domains;

  const domainsList = currentCatObj
    ? (hasDomains ? currentCatObj.domains : [
        {
          id:     `${currentCatObj.id}-domain`,
          name:   `${currentCatObj.name} Domain`,
          tracks: currentCatObj.tracks,
          desc:   `Core study syllabus in ${currentCatObj.name}.`,
        }
      ])
    : [];

  const currentDomainObj = domainsList.find(d => d.id === currentDomainId);
  const tracksList       = currentDomainObj ? currentDomainObj.tracks : [];

  const renderBreadcrumbs = () => {
    const crumbs = [
      <span
        key="root"
        className={`breadcrumb-chip ${navPath.length === 0 ? 'active' : ''}`}
        onClick={() => handleBreadcrumbClick(-1)}
      >
        Academic Courses
      </span>,
    ];

    navPath.forEach((step, idx) => {
      const isLast = idx === navPath.length - 1;
      let name = step;
      if (idx === 0) {
        name = step === 'technical' ? 'Technical' : 'Non-Technical';
      } else if (idx === 1) {
        const cat = categoriesList.find(c => c.id === step);
        name = cat ? cat.name : step;
      } else if (idx === 2) {
        const dom = domainsList.find(d => d.id === step);
        name = dom ? dom.name : step;
      }
      crumbs.push(<span key={`sep-${idx}`} className="breadcrumb-separator">&gt;</span>);
      crumbs.push(
        <span
          key={`crumb-${idx}`}
          className={`breadcrumb-chip ${isLast ? 'active' : ''}`}
          onClick={() => !isLast && handleBreadcrumbClick(idx)}
        >
          {name}
        </span>
      );
    });

    return <div className="breadcrumbs-container">{crumbs}</div>;
  };

  // ─────────────────────────────────────────────────────────────────────────
  //  RENDER
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="courses-page section">
      <ToastNotification toasts={toasts} onRemove={removeToast} />
      <div className="container">

        {/* Section Header */}
        <div className="courses-header-section">
          <h1>Academic Courses</h1>
          <p>
            Explore structured learning paths designed to help students discover
            departments, domains, tracks, and courses.
          </p>
        </div>

        {renderBreadcrumbs()}

        <div className="explorer-grid-container">

          {/* ── STEP 1: Departments ─────────────────────────────────────────── */}
          {navPath.length === 0 && (
            <div className="explorer-grid">

              <div className="lms-card" onClick={() => setNavPath(['technical'])}>
                <div className="lms-card-top grad-technical">
                  <GeometricOverlay />
                  <span className="lms-card-badge">Technical</span>
                  <div className="lms-card-icon">{getIcon('technical')}</div>
                </div>
                <div className="lms-card-bottom">
                  <h3 className="lms-card-title">Technical Department</h3>
                  <div className="lms-card-meta-row">
                    <span className="meta-icon-wrapper">📚</span>
                    <span className="meta-text-highlight">5 Academic Categories</span>
                  </div>
                  <p className="lms-card-desc">
                    Engineering, programming architectures, advanced artificial intelligence
                    models, cloud frameworks, and data science fields.
                  </p>
                  <button className="lms-action-btn button-technical">Explore Categories</button>
                </div>
              </div>

              <div className="lms-card" onClick={() => setNavPath(['non-technical'])}>
                <div className="lms-card-top grad-non-technical">
                  <GeometricOverlay />
                  <span className="lms-card-badge">Non-Technical</span>
                  <div className="lms-card-icon">{getIcon('non-technical')}</div>
                </div>
                <div className="lms-card-bottom">
                  <h3 className="lms-card-title">Non-Technical Department</h3>
                  <div className="lms-card-meta-row">
                    <span className="meta-icon-wrapper">🎨</span>
                    <span className="meta-text-highlight">5 Skill Segments</span>
                  </div>
                  <p className="lms-card-desc">
                    Business strategy, structural professional communication, corporate
                    leadership modules, creative design, and soft skills training.
                  </p>
                  <button className="lms-action-btn button-non-technical">Explore Categories</button>
                </div>
              </div>

            </div>
          )}

          {/* ── STEP 2: Categories ──────────────────────────────────────────── */}
          {navPath.length === 1 && (
            <div className="explorer-grid">
              {categoriesList.map((cat) => {
                const countDomains   = cat.domains ? cat.domains.length : 1;
                const enrollmentInfo = getCategoryEnrollmentInfo(cat);
                const tracks         = cat.domains ? cat.domains.flatMap(d => d.tracks) : cat.tracks;
                const weeks          = tracks?.reduce((acc, t) => acc + parseInt(t.duration || '0', 10), 0) || 0;
                const duration       = weeks > 0 ? `${weeks} Weeks Total` : 'Self-paced';

                return (
                  <div
                    className="lms-card"
                    key={cat.id}
                    onClick={() => setNavPath([...navPath, cat.id])}
                  >
                    <div className="lms-card-top grad-courses">
                      <GeometricOverlay />
                      <span className="lms-card-badge">Stream</span>
                      <div className="lms-card-icon">{getIcon(cat.id)}</div>
                    </div>
                    <div className="lms-card-bottom">
                      <h3 className="lms-card-title">{cat.name}</h3>
                      <div className="lms-card-meta-row">
                        <span className="meta-icon-wrapper">📅</span>
                        <span className="meta-text-highlight">{duration}</span>
                      </div>
                      <p className="lms-card-desc">
                        Explore foundational methodologies and deep-dive conceptual
                        structures inside the comprehensive {cat.name} roadmap.
                      </p>
                      {enrollmentInfo && (
                        <div className="lms-progress-container">
                          <div className="lms-progress-labels">
                            <span>Track Progress</span>
                            <span>{enrollmentInfo.progress}%</span>
                          </div>
                          <div className="lms-progress-bar-bg">
                            <div
                              className="lms-progress-bar-fill fill-courses"
                              style={{ width: `${enrollmentInfo.progress}%` }}
                            />
                          </div>
                        </div>
                      )}
                      <div className="lms-card-subtext">
                        <span>📂 {countDomains} {countDomains === 1 ? 'Domain Area' : 'Domain Areas'}</span>
                      </div>
                      <button className="lms-action-btn button-courses">Explore Tracks</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── STEP 3: Domains ─────────────────────────────────────────────── */}
          {navPath.length === 2 && (
            <div className="explorer-grid">
              {domainsList.map((dom) => {
                const countTracks = dom.tracks?.length || 0;
                return (
                  <div
                    className="lms-card"
                    key={dom.id}
                    onClick={() => setNavPath([...navPath, dom.id])}
                  >
                    <div className="lms-card-top grad-domains">
                      <GeometricOverlay />
                      <span className="lms-card-badge">Domain</span>
                      <div className="lms-card-icon">{getIcon(dom.id)}</div>
                    </div>
                    <div className="lms-card-bottom">
                      <h3 className="lms-card-title">{dom.name}</h3>
                      <div className="lms-card-meta-row">
                        <span className="meta-icon-wrapper">🛤️</span>
                        <span className="meta-text-highlight">
                          {countTracks} Academic {countTracks === 1 ? 'Track' : 'Tracks'}
                        </span>
                      </div>
                      <p className="lms-card-desc">
                        {dom.desc || 'Explore structural core specializations, structured modules, and practical test blueprints built for this domain.'}
                      </p>
                      <button className="lms-action-btn button-domains">Explore Syllabus</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── STEP 4: Tracks (Enrollment happens here) ────────────────────── */}
          {navPath.length === 3 && (
            <div className="explorer-grid">
              {tracksList.map((track) => {
                const progress     = getTrackProgress(track.id);
                const enrollState  = enrollingIds[String(track.id)];
                const isEnrolled   = enrollState === 'enrolled';
                const isLoading    = enrollState === 'loading';

                return (
                  <div
                    className="lms-card"
                    key={track.id}
                    onClick={() => navigate(`/courses/${track.id}`, { state: { fromPath: navPath } })}
                  >
                    <div className="lms-card-top grad-tracks">
                      <GeometricOverlay />
                      <span className="lms-card-badge">{track.level || 'Professional'}</span>
                      <div className="lms-card-icon">📜</div>
                      {isEnrolled && (
                        <span className="lms-enrolled-tick">✓ Enrolled</span>
                      )}
                    </div>

                    <div className="lms-card-bottom">
                      <h3 className="lms-card-title">{track.name}</h3>

                      <div className="lms-card-meta-row">
                        <span className="meta-icon-wrapper">⏱️</span>
                        <span className="meta-text-highlight">{track.duration || 'Self-paced'}</span>
                      </div>

                      <p className="lms-card-desc">
                        {track.desc || 'Comprehensive professional training track complete with core syllabus modules and practice handbooks.'}
                      </p>

                      {progress !== null && (
                        <div className="lms-progress-container">
                          <div className="lms-progress-labels">
                            <span>Your Progress</span>
                            <span>{progress}%</span>
                          </div>
                          <div className="lms-progress-bar-bg">
                            <div
                              className="lms-progress-bar-fill fill-tracks"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="lms-card-subtext">
                        <span>👨‍🏫 Instructor: {track.instructor || 'Faculty'}</span>
                      </div>

                      {/* ── Dual action buttons ───────────────────────────── */}
                      <div className="lms-track-actions">
                        <button
                          className={`lms-enroll-btn ${isEnrolled ? 'enrolled' : ''} ${isLoading ? 'loading' : ''}`}
                          onClick={(e) => handleEnrollTrack(e, track.id)}
                          disabled={isEnrolled || isLoading}
                          title={
                            isEnrolled
                              ? 'Already enrolled'
                              : isLoading
                              ? 'Enrolling…'
                              : 'Enroll in this course'
                          }
                        >
                          {isLoading ? (
                            <><span className="lms-enroll-spinner" /> Enrolling…</>
                          ) : isEnrolled ? (
                            <>✓ Enrolled</>
                          ) : (
                            <>+ Enroll Now</>
                          )}
                        </button>

                        <button
                          className="lms-action-btn button-tracks"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/courses/${track.id}`, { state: { fromPath: navPath } });
                          }}
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {tracksList.length === 0 && (
                <div className="no-cards-box">
                  <h3>No tracks available</h3>
                  <p>Check back later or click a different domain path.</p>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Courses;