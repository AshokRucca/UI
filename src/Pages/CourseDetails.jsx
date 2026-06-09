import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import apiConfig, { getHeaders } from '../services/api';
import { getCourseImage, coursesData } from './Courses';
import './CourseDetails.css';

const Modal = ({ isOpen, title, children, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
};

const CourseDetails = () => {
  const { id } = useParams();
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();

  // Checks if the ID is a mock numeric ID
  const isMock = !isNaN(Number(id));

  // ─── Course Metadata States ────────────────────────────────────────────────
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState('');

  // ─── Enrollment States ──────────────────────────────────────────────────────
  const [enrollment, setEnrollment] = useState(null); // active enrollment object
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);

  // ─── Course Player States ───────────────────────────────────────────────────
  const [modules, setModules] = useState([]);
  const [loadingModules, setLoadingModules] = useState(false);
  const [selectedSubModule, setSelectedSubModule] = useState(null);
  const [subModuleContent, setSubModuleContent] = useState({ videos: [], assignments: [] });
  const [loadingContent, setLoadingContent] = useState(false);
  
  // Expanded modules state
  const [expandedModules, setExpandedModules] = useState({});

  // ─── Certificate States ─────────────────────────────────────────────────────
  const [isGeneratingCert, setIsGeneratingCert] = useState(false);
  const [generatedCert, setGeneratedCert] = useState(null);

  // Fetch Course details & check enrollment
  const loadCourseData = useCallback(async () => {
    setLoading(true);
    setErrorText('');
    try {
      if (isMock) {
        // Fallback mock course loading
        const mockCourse = coursesData.find(c => c.id === parseInt(id, 10));
        if (mockCourse) {
          setCourse({
            _id: mockCourse.id,
            name: mockCourse.title,
            instructor: mockCourse.instructor,
            duration: mockCourse.duration,
            level: mockCourse.level,
            description: mockCourse.desc,
            skills: mockCourse.skills,
            image: mockCourse.image
          });
          // Setup mock modules for fallback player
          setModules([
            { _id: 'm1', name: 'Module 1: Introduction & Fundamentals', order: 1, submodules: [
              { _id: 'sm1', name: '1.1 Welcome & Course Overview', order: 1 },
              { _id: 'sm2', name: '1.2 Core Concepts & Syntax', order: 2 }
            ]},
            { _id: 'm2', name: 'Module 2: Advanced Topics & Tools', order: 2, submodules: [
              { _id: 'sm3', name: '2.1 Working with APIs & Integration', order: 1 },
              { _id: 'sm4', name: '2.2 Deployment & Capstone Launch', order: 2 }
            ]}
          ]);
        } else {
          setErrorText('Mock course not found.');
        }
        setLoading(false);
        return;
      }

      // Backend Course loading
      // Get course detail via tracks endpoint
      const res = await fetch(apiConfig.courses, { headers: getHeaders(token) });
      const data = await res.json();
      if (res.ok || data.success) {
        const list = data.courses || data || [];
        const found = list.find(c => c._id === id);
        if (found) {
          setCourse(found);
          // Check enrollment if user is logged in
          if (token) {
            const enrollRes = await fetch(apiConfig.myEnrollments, { headers: getHeaders(token) });
            const enrollData = await enrollRes.json();
            const enrollmentsList = enrollData.enrollments || (Array.isArray(enrollData.data) ? enrollData.data : (Array.isArray(enrollData) ? enrollData : []));
            const active = enrollmentsList.find(e => {
              const cid = e.courseId?._id || e.courseId?.id || e.courseId;
              return cid === id;
            });
            if (active) {
              setEnrollment({ ...active, progress: active.progressPercentage || active.progress || 0 });
              setIsEnrolled(true);
            }
          }
        } else {
          setErrorText('Course not found in system repository.');
        }
      } else {
        setErrorText(data.error || 'Failed to retrieve course info.');
      }
    } catch (err) {
      console.error(err);
      setErrorText('Error communicating with course directory server.');
    } finally {
      setLoading(false);
    }
  }, [id, isMock, token]);

  useEffect(() => {
    loadCourseData();
  }, [loadCourseData]);

  // Load modules for player
  const loadModules = useCallback(async () => {
    if (isMock || !token) return;
    setLoadingModules(true);
    try {
      const res = await fetch(`${apiConfig.modules}?courseId=${id}`, { headers: getHeaders(token) });
      const data = await res.json();
      if (res.ok || data.success) {
        const mods = data.modules || data || [];
        // For each module, load sub-modules
        const modsWithSubs = await Promise.all(mods.map(async (mod) => {
          try {
            const subRes = await fetch(`${apiConfig.subModules}?moduleId=${mod._id}`, { headers: getHeaders(token) });
            const subData = await subRes.json();
            return { ...mod, submodules: subData.subModules || subData || [] };
          } catch {
            return { ...mod, submodules: [] };
          }
        }));
        setModules(modsWithSubs.sort((a, b) => a.order - b.order));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingModules(false);
    }
  }, [id, isMock, token]);

  useEffect(() => {
    if (isEnrolled && !isMock) {
      loadModules();
    }
  }, [isEnrolled, isMock, loadModules]);

  // Load videos and assignments for selected submodule
  useEffect(() => {
    if (!selectedSubModule || isMock) return;
    const loadSubModuleContent = async () => {
      setLoadingContent(true);
      try {
        const vRes = await fetch(`${apiConfig.videos}?subModuleId=${selectedSubModule._id}`, { headers: getHeaders(token) });
        const vData = await vRes.json();
        const aRes = await fetch(`${apiConfig.assignments}?moduleId=${selectedSubModule.moduleId || ''}`, { headers: getHeaders(token) });
        const aData = await aRes.json();
        
        setSubModuleContent({
          videos: vRes.ok ? (vData.videos || vData || []) : [],
          assignments: aRes.ok ? (aData.assignments || aData || []) : []
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingContent(false);
      }
    };
    loadSubModuleContent();
  }, [selectedSubModule, isMock, token]);

  // Enroll handler
  const handleEnroll = async () => {
    if (!token) {
      navigate('/login');
      return;
    }
    setIsEnrolling(true);
    try {
      if (isMock) {
        // Mock enrollment simulation
        setIsEnrolled(true);
        setEnrollment({ _id: 'mock_enroll', progress: 0, completed: false, completedSubModules: [] });
        setIsEnrolling(false);
        return;
      }

      // Backend enrollment
      const res = await fetch(apiConfig.enrollments, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify({ courseId: id }),
      });
      const data = await res.json();
      if (res.ok || data.success) {
        const active = data.enrollment || data;
        setEnrollment({ ...active, progress: active.progressPercentage || active.progress || 0 });
        setIsEnrolled(true);
        loadModules();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsEnrolling(false);
    }
  };

  // Complete SubModule handler
  const handleCompleteSubModule = async (subModId) => {
    try {
      if (isMock) {
        // Mock completion calculation
        setEnrollment(prev => {
          if (!prev) return null;
          const completedSubs = prev.completedSubModules || [];
          let nextSubs = [...completedSubs];
          if (!nextSubs.includes(subModId)) {
            nextSubs.push(subModId);
          }
          const totalSubs = 4; // Mock has 4 submodules
          const nextProgress = Math.min(100, Math.round((nextSubs.length / totalSubs) * 100));
          return {
            ...prev,
            completedSubModules: nextSubs,
            progress: nextProgress,
            completed: nextProgress === 100
          };
        });
        return;
      }

      // Backend completion
      const res = await fetch(apiConfig.updateProgress(enrollment._id), {
        method: 'PUT',
        headers: getHeaders(token),
        body: JSON.stringify({ subModuleId: subModId }),
      });
      const data = await res.json();
      if (res.ok || data.success) {
        // Refresh enrollment progress
        const updated = data.enrollment || data.updatedEnrollment || data;
        setEnrollment(prev => ({
          ...prev,
          progress: updated.progressPercentage || updated.progress || prev.progress,
          completed: updated.completed || prev.completed,
          completedSubModules: updated.completedSubModules || prev.completedSubModules || []
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Generate Certificate
  const handleGenerateCertificate = async () => {
    setIsGeneratingCert(true);
    try {
      if (isMock) {
        // Mock certificate simulation
        setGeneratedCert({
          _id: 'CERT-MOCK-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
          courseId: { name: course.name },
          createdAt: new Date().toISOString()
        });
        setIsGeneratingCert(false);
        return;
      }

      const res = await fetch(apiConfig.generateCertificate, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify({ courseId: id }),
      });
      const data = await res.json();
      if (res.ok || data.success) {
        setGeneratedCert(data.certificate || data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingCert(false);
    }
  };

  const toggleModuleExpand = (modId) => {
    setExpandedModules(prev => ({ ...prev, [modId]: !prev[modId] }));
  };

  if (loading) {
    return (
      <div className="course-details-page section" style={{ textAlign: 'center' }}>
        <div className="container">
          <div className="adm-spinner" style={{ margin: '0 auto 16px' }} />
          <h3>Loading academic materials...</h3>
        </div>
      </div>
    );
  }

  if (errorText || !course) {
    return (
      <div className="course-details-error section">
        <div className="container error-container" style={{ textAlign: 'center' }}>
          <h2>⚠️ Course Directory Error</h2>
          <p>{errorText || "The selected course syllabus could not be retrieved."}</p>
          <Link to="/courses" className="btn btn-primary" style={{ marginTop: '20px' }}>
            Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  const isCompleted = enrollment?.progress === 100 || enrollment?.completed;

  return (
    <div className="course-details-page">
      {/* ─── CASE A: USER ENROLLED (Display Interactive Course Player) ─── */}
      {isEnrolled ? (
        <div className="player-layout">
          {/* Main Video & Lesson Content Player */}
          <div className="player-main">
            {selectedSubModule ? (
              <div className="player-content-wrapper">
                <span className="player-breadcrumb">Syllabus Path / Lesson Player</span>
                <h2 className="player-lesson-title">{selectedSubModule.name}</h2>

                {/* Video Container */}
                <div className="player-video-box">
                  {loadingContent ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                      <div className="adm-spinner" />
                    </div>
                  ) : subModuleContent.videos.length > 0 ? (
                    <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', width: '100%' }}>
                      <iframe
                        src={subModuleContent.videos[0].videoUrl?.replace('watch?v=', 'embed/')}
                        title={subModuleContent.videos[0].title}
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0, borderRadius: '8px' }}
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className="player-video-placeholder">
                      <span style={{ fontSize: '4rem', marginBottom: '12px' }}>📺</span>
                      <h4>No video attached to this sub-module</h4>
                      <p>Read the module handbook and complete the assignments listed below.</p>
                    </div>
                  )}
                </div>

                {/* Details and Actions */}
                <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    {subModuleContent.videos.length > 0 && (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        ⏱️ Duration: {subModuleContent.videos[0].duration || 'N/A'} mins | Video Lessons
                      </p>
                    )}
                    {subModuleContent.assignments.length > 0 && (
                      <div style={{ marginTop: '14px', background: 'rgba(124, 58, 237, 0.05)', border: '1px solid var(--accent-purple-light)', borderRadius: '8px', padding: '16px' }}>
                        <h5 style={{ fontWeight: '800', margin: '0 0 4px 0', fontSize: '0.9rem' }}>📋 Lesson Assignment</h5>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-dark)' }}>
                          <strong>{subModuleContent.assignments[0].title}:</strong> {subModuleContent.assignments[0].description} (Max Marks: {subModuleContent.assignments[0].maxMarks || 100})
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Complete Button */}
                  {enrollment?.completedSubModules?.includes(selectedSubModule._id) ? (
                    <span style={{ padding: '8px 16px', background: '#d1fae5', color: '#065f46', fontSize: '0.9rem', borderRadius: '6px', fontWeight: 'bold' }}>
                      ✔️ Lesson Completed
                    </span>
                  ) : (
                    <button 
                      onClick={() => handleCompleteSubModule(selectedSubModule._id)}
                      className="btn btn-primary"
                      style={{ padding: '10px 20px', fontSize: '0.9rem' }}
                    >
                      Complete Lesson & Update Progress
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="player-intro-box">
                <h2>Welcome to {course.name}!</h2>
                <p>Select any submodule from the sidebar to begin watching lessons, reviewing assignments, and progressing towards your certification.</p>
                <div style={{ width: '100%', maxWidth: '400px', backgroundColor: '#e2e8f0', height: '10px', borderRadius: '5px', overflow: 'hidden', marginTop: '20px' }}>
                  <div style={{ width: `${enrollment?.progress || 0}%`, height: '100%', backgroundColor: 'var(--primary-purple)', transition: 'width 0.4s ease' }} />
                </div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 'bold', marginTop: '8px' }}>
                  Course Completed: {enrollment?.progress || 0}%
                </span>

                {/* Banner to Generate Certificate */}
                {isCompleted && (
                  <div style={{ marginTop: '30px', padding: '24px', background: 'linear-gradient(135deg, #f5f3ff 0%, #ddd6fe 100%)', border: '2px solid #7c3aed', borderRadius: '12px', textAlign: 'center', width: '100%', maxWidth: '500px' }}>
                    <h3 style={{ color: 'var(--primary-purple)', fontWeight: '800', marginBottom: '8px' }}>🎉 Course Completed!</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-dark)', marginBottom: '16px' }}>
                      You have successfully finished all sub-modules. Generate your certificate of completion below.
                    </p>
                    <button 
                      onClick={handleGenerateCertificate} 
                      disabled={isGeneratingCert}
                      className="btn btn-primary"
                    >
                      {isGeneratingCert ? 'Generating...' : '🏆 Claim Certificate'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar Course Navigator (Modules & SubModules) */}
          <div className="player-sidebar">
            <div className="player-sidebar-header">
              <h4>Syllabus Roadmap</h4>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'bold', marginTop: '8px' }}>
                <span>Progress</span>
                <span>{enrollment?.progress || 0}%</span>
              </div>
              <div style={{ width: '100%', height: '6px', backgroundColor: '#e2e8f0', borderRadius: '3px', overflow: 'hidden', marginTop: '4px' }}>
                <div style={{ width: `${enrollment?.progress || 0}%`, height: '100%', backgroundColor: 'var(--primary-purple)' }} />
              </div>
            </div>

            <div className="player-modules-list">
              {loadingModules ? (
                <div style={{ textAlign: 'center', padding: '20px' }}>Loading roadmap...</div>
              ) : modules.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  No syllabus modules uploaded for this course yet.
                </div>
              ) : (
                modules.map((mod) => {
                  const isExpanded = !!expandedModules[mod._id];
                  return (
                    <div key={mod._id} className="player-mod-item">
                      <button 
                        onClick={() => toggleModuleExpand(mod._id)}
                        className="player-mod-header"
                      >
                        <span style={{ fontSize: '0.75rem', marginRight: '6px' }}>{isExpanded ? '▼' : '▶'}</span>
                        <span style={{ textAlign: 'left' }}>{mod.name}</span>
                      </button>

                      {isExpanded && (
                        <div className="player-submods-container">
                          {mod.submodules?.map((sub) => {
                            const isSelected = selectedSubModule?._id === sub._id;
                            const completed = enrollment?.completedSubModules?.includes(sub._id);
                            return (
                              <button
                                key={sub._id}
                                onClick={() => setSelectedSubModule({ ...sub, moduleId: mod._id })}
                                className={`player-submod-row ${isSelected ? 'active' : ''}`}
                              >
                                <span style={{ color: completed ? '#2ecc71' : '#cbd5e1', marginRight: '8px', fontSize: '1rem' }}>
                                  {completed ? '✔️' : '○'}
                                </span>
                                <span style={{ textDecoration: completed ? 'line-through' : 'none', color: completed ? 'var(--text-muted)' : 'inherit' }}>
                                  {sub.name}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
            
            <div style={{ padding: '16px', borderTop: '1px solid var(--border-gray)', marginTop: 'auto' }}>
              <Link to="/dashboard" className="btn btn-outline" style={{ width: '100%', fontSize: '0.8rem', padding: '8px' }}>
                ← Leave Player
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* ─── CASE B: USER NOT ENROLLED (Display Course Landing Details Page) ─── */
        <>
          {/* Course Banner */}
          <div className="course-banner-section">
            <div className="course-banner-overlay"></div>
            <img src={course.image || getCourseImage(course.name)} alt={course.name} className="course-banner-img" />
            <div className="container course-banner-content">
              <div className="course-badge">{course.level || 'Academic Program'}</div>
              <h1 className="course-detail-title">{course.name}</h1>
              <p className="course-detail-instructor">
                Instructed by <strong>{course.instructor || 'LMS Faculty'}</strong>
              </p>
            </div>
          </div>

          {/* Main Course Info Section */}
          <div className="course-info-section section">
            <div className="container course-info-container-new">
              {/* Left Side: Overview */}
              <div className="course-main-content">
                <div className="info-card-new">
                  <h2 className="info-card-title">Course Description</h2>
                  <p className="course-description-text">{course.description}</p>
                  <p className="course-description-long">
                    This comprehensive path is designed to take you from core fundamental structures to advanced industry-standard concepts. Led by {course.instructor || 'our certified expert'}, this course contains detailed video modules, coding assignments, and a final assessment project, enabling students to gain complete expertise.
                  </p>

                  <div className="course-specs-bar">
                    <div className="spec-bar-item">
                      <span className="spec-bar-label">Duration:</span>
                      <span className="spec-bar-value">{course.duration || 'Self-paced'}</span>
                    </div>
                    <div className="spec-bar-item">
                      <span className="spec-bar-label">Instructor:</span>
                      <span className="spec-bar-value">{course.instructor || 'LMS Staff'}</span>
                    </div>
                    <div className="spec-bar-item">
                      <span className="spec-bar-label">Status:</span>
                      <span className="spec-bar-value" style={{ textTransform: 'uppercase', color: '#27ae60', fontWeight: 'bold' }}>
                        {course.status || 'Active'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side: Graphic & Enrollment Action */}
              <div className="course-sidebar-new">
                <div className="course-detail-image-card">
                  <img src={course.image || getCourseImage(course.name)} alt={course.name} className="detail-card-img" />
                </div>

                <div className="sidebar-enroll-card">
                  <button 
                    className="btn btn-primary enroll-btn-new" 
                    onClick={handleEnroll}
                    disabled={isEnrolling}
                  >
                    {isEnrolling ? 'Processing Enrollment...' : 'Enroll in Course'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Certificate Success Modal */}
      {generatedCert && (
        <Modal 
          isOpen={!!generatedCert} 
          title="🏆 Certificate Generated Successfully!" 
          onClose={() => setGeneratedCert(null)}
        >
          <div style={{ padding: '24px', textAlign: 'center', background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)' }}>
            <span style={{ fontSize: '3.5rem' }}>🎓</span>
            <h3 style={{ margin: '12px 0 6px', fontWeight: '800' }}>Certificate of Completion</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              This document is officially issued to verify your complete understanding and syllabus marks.
            </p>
            
            <div style={{
              background: '#fff',
              border: '1px solid #e9d5ff',
              borderRadius: '8px',
              padding: '16px',
              textAlign: 'left',
              fontSize: '0.85rem',
              marginBottom: '20px'
            }}>
              <div><strong>Course:</strong> {generatedCert.courseId?.name || course.name}</div>
              <div style={{ marginTop: '6px' }}><strong>Verified Student:</strong> {user?.name || user?.email}</div>
              <div style={{ marginTop: '6px' }}><strong>Issue Date:</strong> {formatDate(generatedCert.createdAt)}</div>
              <div style={{ marginTop: '10px', fontSize: '0.75rem', color: 'var(--primary-purple)', borderTop: '1px solid #e2e8f0', paddingTop: '8px', fontWeight: 'bold' }}>
                CERTIFICATE ID: {generatedCert._id?.toUpperCase() || 'MOCK-ID'}
              </div>
            </div>
            
            <button 
              className="btn btn-primary" 
              style={{ width: '100%' }}
              onClick={() => { setGeneratedCert(null); navigate('/dashboard'); }}
            >
              Go to Certificates Directory
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default CourseDetails;
