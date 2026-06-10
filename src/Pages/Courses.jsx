import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Courses.css';
import { departmentData } from '../services/courseHierarchyData';

// Forward exports for compatibility with other files (like CourseDetails.jsx)
import { coursesData as hierarchyCoursesData, getCourseImage as getHierarchyImage } from '../services/courseHierarchyData';
export const getCourseImage = getHierarchyImage;
export const coursesData = hierarchyCoursesData;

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
    'back-end': '⚙️'
  };
  return iconMap[id] || '📚';
};

const Courses = () => {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  // Navigation path state e.g. [] -> depts, ['technical'] -> courses/categories, etc.
  const [navPath, setNavPath] = useState([]);
  const [enrolledList, setEnrolledList] = useState([]);

  // Restore breadcrumb path state if coming back from Track Details
  useEffect(() => {
    if (location.state?.restorePath) {
      setNavPath(location.state.restorePath);
    }
  }, [location.state]);

  // Fetch enrollments on mount to display progress indicators
  useEffect(() => {
    if (!token) return;
    const fetchEnrollments = async () => {
      try {
        const res = await fetch('https://brillon-tasks-1.onrender.com/api/v1/enrollments/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
          setEnrolledList(data.enrollments || data.data || []);
        }
      } catch (err) {
        console.error('Failed to load enrollments for progress checks', err);
      }
    };
    fetchEnrollments();
  }, [token]);

  const getTrackProgress = (trackId) => {
    const found = enrolledList.find(e => {
      const cid = e.courseId?._id || e.courseId?.id || e.courseId;
      return String(cid) === String(trackId);
    });
    return found ? (found.progressPercentage || found.progress || 0) : null;
  };

  const getCategoryEnrollmentInfo = (catObj) => {
    const list = [];
    if (catObj.domains) {
      catObj.domains.forEach(d => list.push(...d.tracks));
    } else if (catObj.tracks) {
      list.push(...catObj.tracks);
    }

    let enrolledCount = 0;
    let totalProgress = 0;

    list.forEach(track => {
      const prog = getTrackProgress(track.id);
      if (prog !== null) {
        enrolledCount++;
        totalProgress += prog;
      }
    });

    if (enrolledCount === 0) return null;
    return {
      count: enrolledCount,
      progress: Math.round(totalProgress / enrolledCount)
    };
  };

  const handleBreadcrumbClick = (index) => {
    if (index === -1) {
      setNavPath([]);
    } else {
      setNavPath(navPath.slice(0, index + 1));
    }
  };

  // Resolve current view context from navPath
  const currentDeptId = navPath[0];
  const currentCatId = navPath[1];
  const currentDomainId = navPath[2];

  const currentDeptObj = departmentData.find(d => d.id === currentDeptId);
  const categoriesList = currentDeptObj ? currentDeptObj.categories : [];

  const currentCatObj = categoriesList.find(c => c.id === currentCatId);
  const hasDomains = currentCatObj && !!currentCatObj.domains;

  const domainsList = currentCatObj
    ? (hasDomains ? currentCatObj.domains : [
      {
        id: `${currentCatObj.id}-domain`,
        name: `${currentCatObj.name} Domain`,
        tracks: currentCatObj.tracks,
        desc: `Core study syllabus in ${currentCatObj.name}.`
      }
    ])
    : [];

  const currentDomainObj = domainsList.find(d => d.id === currentDomainId);
  const tracksList = currentDomainObj ? currentDomainObj.tracks : [];

  // Breadcrumbs builder
  const renderBreadcrumbs = () => {
    const crumbs = [
      <span
        key="root"
        className={`breadcrumb-chip ${navPath.length === 0 ? 'active' : ''}`}
        onClick={() => handleBreadcrumbClick(-1)}
      >
        Academic Courses
      </span>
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

  return (
    <div className="courses-page section">
      <div className="container">

        {/* Section Header */}
        <div className="courses-header-section">
          <h1>Academic Courses</h1>
          <p>
            Explore structured learning paths designed to help students discover departments, domains, tracks, and courses.
          </p>
        </div>

        {/* Clickable Breadcrumbs */}
        {renderBreadcrumbs()}

        {/* Content Navigation Area */}
        <div className="explorer-grid-container">

          {/* STEP 1: Departments View */}
          {navPath.length === 0 && (
            <div className="explorer-grid">

              {/* Technical Department Card */}
              <div
                className="lms-card"
                onClick={() => setNavPath(['technical'])}
              >
                <div className="lms-card-top grad-technical">
                  <span className="lms-card-badge">Badge: Technical</span>
                  <div className="lms-card-icon">{getIcon('technical')}</div>
                </div>
                <div className="lms-card-bottom">
                  <h3 className="lms-card-title">Technical</h3>
                  <p className="lms-card-desc">
                    Engineering, Programming, AI, Cloud, Data Science and Technical Skills
                  </p>
                  <div className="lms-card-meta">
                    <span>📚 5 Categories</span>
                    <span>⚡ Professional Path</span>
                  </div>
                </div>
              </div>

              {/* Non-Technical Department Card */}
              <div
                className="lms-card"
                onClick={() => setNavPath(['non-technical'])}
              >
                <div className="lms-card-top grad-non-technical">
                  <span className="lms-card-badge">Badge: Non-Technical</span>
                  <div className="lms-card-icon">{getIcon('non-technical')}</div>
                </div>
                <div className="lms-card-bottom">
                  <h3 className="lms-card-title">Non-Technical</h3>
                  <p className="lms-card-desc">
                    Business, Communication, Leadership, Design and Soft Skills
                  </p>
                  <div className="lms-card-meta">
                    <span>📚 5 Categories</span>
                    <span>⚡ Placement Ready</span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* STEP 2: Courses View (Category level) */}
          {navPath.length === 1 && (
            <div className="explorer-grid">
              {categoriesList.map((cat) => {
                const img = getCourseImage(cat.name);
                const countDomains = cat.domains ? cat.domains.length : 1;
                const enrollmentInfo = getCategoryEnrollmentInfo(cat);

                // Estimate total duration
                let duration = 'Self-paced';
                const tracks = cat.domains ? cat.domains.flatMap(d => d.tracks) : cat.tracks;
                if (tracks && tracks.length > 0) {
                  const weeks = tracks.reduce((acc, t) => acc + parseInt(t.duration || '0', 10), 0);
                  duration = weeks > 0 ? `${weeks} Weeks` : 'Self-paced';
                }

                return (
                  <div
                    className="lms-card"
                    key={cat.id}
                    onClick={() => setNavPath([...navPath, cat.id])}
                  >
                    {/* Course card image or icon */}
                    <div style={{ position: 'relative', height: '180px', overflow: 'hidden' }}>
                      <img src={img} alt={cat.name} className="lms-card-image" />
                      <span className="lms-card-badge">Category</span>
                    </div>

                    <div className="lms-card-bottom">
                      <h3 className="lms-card-title">{cat.name}</h3>
                      <p className="lms-card-desc">
                        Explore core and advanced concepts in the structured {cat.name} stream.
                      </p>

                      {/* Enrolled Progress Indicator */}
                      {enrollmentInfo && (
                        <div style={{ marginBottom: '12px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary-purple)', marginBottom: '4px' }}>
                            <span>Progress</span>
                            <span>{enrollmentInfo.progress}%</span>
                          </div>
                          <div style={{ width: '100%', height: '6px', background: 'var(--border-gray)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ width: `${enrollmentInfo.progress}%`, height: '100%', background: 'var(--primary-purple)' }} />
                          </div>
                        </div>
                      )}

                      <div className="lms-card-meta">
                        <span>📂 {countDomains} {countDomains === 1 ? 'Domain' : 'Domains'}</span>
                        <span>⏱️ {duration}</span>
                      </div>
                    </div>

                    {/* Interactive Floating Hover Overlay */}
                    <div className="card-hover-overlay">
                      <h4 className="overlay-title">{cat.name}</h4>
                      <p className="overlay-subtitle">Begin your learning path</p>
                      <button className="overlay-btn">[ Enroll Now ]</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* STEP 3: Domains View */}
          {navPath.length === 2 && (
            <div className="explorer-grid">
              {domainsList.map((dom) => {
                const countTracks = dom.tracks ? dom.tracks.length : 0;

                return (
                  <div
                    className="lms-card"
                    key={dom.id}
                    onClick={() => setNavPath([...navPath, dom.id])}
                  >
                    <div className="lms-card-top grad-domains">
                      <span className="lms-card-badge">Domain</span>
                      <div className="lms-card-icon">{getIcon(dom.id)}</div>
                    </div>
                    <div className="lms-card-bottom">
                      <h3 className="lms-card-title">{dom.name}</h3>
                      <p className="lms-card-desc">
                        {dom.desc || 'Explore key specializations and tracks inside this domain.'}
                      </p>
                      <div className="lms-card-meta">
                        <span>🛤️ {countTracks} {countTracks === 1 ? 'Track' : 'Tracks'}</span>
                        <span>🚀 Next Level</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* STEP 4: Tracks View */}
          {navPath.length === 3 && (
            <div className="explorer-grid">
              {tracksList.map((track) => {
                const progress = getTrackProgress(track.id);

                return (
                  <div
                    className="lms-card"
                    key={track.id}
                    onClick={() => navigate(`/courses/${track.id}`, { state: { fromPath: navPath } })}
                  >
                    <div className="lms-card-top grad-tracks">
                      <span className="lms-card-badge">{track.level || 'Academic Track'}</span>
                      <div className="lms-card-icon">📜</div>
                    </div>
                    <div className="lms-card-bottom">
                      <h3 className="lms-card-title">{track.name}</h3>
                      <p className="lms-card-desc">
                        {track.desc || 'Comprehensive learning path with modules and practice handbooks.'}
                      </p>

                      {/* Track Progress if Enrolled */}
                      {progress !== null && (
                        <div style={{ marginBottom: '12px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary-purple)', marginBottom: '4px' }}>
                            <span>Progress</span>
                            <span>{progress}%</span>
                          </div>
                          <div style={{ width: '100%', height: '6px', background: 'var(--border-gray)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ width: `${progress}%`, height: '100%', background: 'var(--primary-purple)' }} />
                          </div>
                        </div>
                      )}

                      <div className="lms-card-meta">
                        <span>⏱️ {track.duration || 'Self-paced'}</span>
                        <span>👨‍🏫 {track.instructor || 'Faculty'}</span>
                      </div>
                    </div>

                    {/* Interactive Hover Overlay to simulate click details */}
                    <div className="card-hover-overlay">
                      <h4 className="overlay-title">{track.name}</h4>
                      <p className="overlay-subtitle">Learn details & enroll</p>
                      <button className="overlay-btn">[ View Track Details ]</button>
                    </div>
                  </div>
                );
              })}

              {tracksList.length === 0 && (
                <div className="no-cards-box">
                  <h3>No tracks available</h3>
                  <p>Check back later or click a different domain.</p>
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
