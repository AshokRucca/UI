import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import apiConfig, { getHeaders } from '../services/api';
import { getCourseImage, coursesData } from './Courses';
import { departmentData } from '../services/courseHierarchyData';
import ToastNotification, { useToast } from '../Components/ToastNotification';
import './CourseDetails.css';

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

const getYouTubeId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

// ── Custom Video Player supporting YouTube API and native Video with playback state sync ──
const CustomVideoPlayer = ({ video, subModuleId, onVideoEnded }) => {
  const [isYoutube, setIsYoutube] = useState(false);
  const [ytId, setYtId] = useState(null);
  const [isNative, setIsNative] = useState(false);
  const ytPlayerRef = useRef(null);
  const videoRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!video || !video.videoUrl) {
      setIsYoutube(false);
      setIsNative(false);
      setYtId(null);
      return;
    }

    const url = video.videoUrl.trim();
    const parsedYtId = getYouTubeId(url);
    if (parsedYtId) {
      setIsYoutube(true);
      setYtId(parsedYtId);
      setIsNative(false);
    } else {
      const isDirectVideo = /\.(mp4|webm|ogg|m4v|mp3)(\?|$)/i.test(url);
      setIsYoutube(false);
      setYtId(null);
      setIsNative(isDirectVideo);
    }
  }, [video]);

  // Handle YouTube Player Integration
  useEffect(() => {
    if (!isYoutube || !ytId) return;

    let player = null;
    let isDestroyed = false;

    if (!window.YT) {
      if (!document.getElementById('youtube-iframe-api-script')) {
        const tag = document.createElement('script');
        tag.id = 'youtube-iframe-api-script';
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
      }
    }

    const initPlayer = () => {
      if (isDestroyed) return;
      const elementId = `yt-player-${subModuleId}`;
      const element = document.getElementById(elementId);
      if (!element) return;

      player = new window.YT.Player(elementId, {
        height: '100%',
        width: '100%',
        videoId: ytId,
        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          showinfo: 0,
          enablejsapi: 1,
          modestbranding: 1
        },
        events: {
          onReady: (event) => {
            ytPlayerRef.current = event.target;
            const savedTime = localStorage.getItem(`video_pos_${subModuleId}`);
            if (savedTime) {
              event.target.seekTo(parseFloat(savedTime), true);
            }
            intervalRef.current = setInterval(() => {
              if (event.target && typeof event.target.getCurrentTime === 'function') {
                const currentTime = event.target.getCurrentTime();
                localStorage.setItem(`video_pos_${subModuleId}`, String(currentTime));
              }
            }, 2000);
          },
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.ENDED) {
              onVideoEnded();
            }
          }
        }
      });
    };

    const checkYTApi = setInterval(() => {
      if (window.YT && window.YT.Player) {
        clearInterval(checkYTApi);
        initPlayer();
      }
    }, 100);

    return () => {
      isDestroyed = true;
      clearInterval(checkYTApi);
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (player && typeof player.destroy === 'function') {
        try {
          player.destroy();
        } catch (e) {
          console.warn('Error destroying YouTube player:', e);
        }
      }
      ytPlayerRef.current = null;
    };
  }, [isYoutube, ytId, subModuleId, onVideoEnded]);

  // Handle Native HTML5 Video events
  const handleNativeTimeUpdate = (e) => {
    localStorage.setItem(`video_pos_${subModuleId}`, String(e.target.currentTime));
  };

  const handleNativeLoadedMetadata = (e) => {
    const savedTime = localStorage.getItem(`video_pos_${subModuleId}`);
    if (savedTime) {
      e.target.currentTime = parseFloat(savedTime);
    }
  };

  if (!video || !video.videoUrl) return null;

  if (isYoutube) {
    return (
      <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', width: '100%', background: '#000' }}>
        <div id={`yt-player-${subModuleId}`} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }} />
      </div>
    );
  }

  if (isNative) {
    return (
      <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', width: '100%', background: '#000' }}>
        <video
          ref={videoRef}
          src={video.videoUrl}
          controls
          onTimeUpdate={handleNativeTimeUpdate}
          onLoadedMetadata={handleNativeLoadedMetadata}
          onEnded={onVideoEnded}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
        />
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', width: '100%' }}>
      <iframe
        src={video.videoUrl}
        title={video.title || "Lesson Video"}
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
        allowFullScreen
      />
      <div style={{
        position: 'absolute',
        bottom: '10px',
        left: '10px',
        right: '10px',
        background: 'rgba(15, 23, 42, 0.9)',
        padding: '8px 12px',
        borderRadius: '6px',
        color: '#fff',
        fontSize: '0.8rem',
        zIndex: 10,
        textAlign: 'center',
        border: '1px solid #334155'
      }}>
        💡 External resource player. Once you finish reviewing, click "Complete Lesson" below.
      </div>
    </div>
  );
};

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
  const location = useLocation();
  const { toasts, showToast, removeToast } = useToast();

  // Route routing type check: is user inside the player?
  const isPlayerRoute = location.pathname.startsWith('/player/');

  // Navigation path tracking from Courses listing page
  const fromPath = location.state?.fromPath || [];

  // Checks if the ID is a mock ID
  const isMock = !isNaN(Number(id)) || coursesData.some(c => c.id === id || String(c._id) === String(id));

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

  // ─── Player Extra Tabs (Notes & Resources) ──────────────────────────────
  const [activePlayerTab, setActivePlayerTab] = useState('description');
  const [newNote, setNewNote] = useState('');
  const [notesList, setNotesList] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(`notes_${id}`) || '[]');
    } catch {
      return [];
    }
  });

  // ─── Certificate States ─────────────────────────────────────────────────────
  const [isGeneratingCert, setIsGeneratingCert] = useState(false);
  const [generatedCert, setGeneratedCert] = useState(null);

  // Save notes list to local storage
  useEffect(() => {
    localStorage.setItem(`notes_${id}`, JSON.stringify(notesList));
  }, [notesList, id]);

  // Fetch Course details & check enrollment
  //
  //  Root cause fix (same as Courses.jsx):
  //    id = 'front-end'  (URL slug param, NOT a MongoDB _id)
  //
  //  Correct approach:
  //    GET /content/courses?trackId=<slug>  →  courses[0]._id  (real MongoDB _id)
  //    Then use course._id for enrollment check + POST /enrollments
  //
  const loadCourseData = useCallback(async () => {
    setLoading(true);
    setErrorText('');
    try {
      if (isMock) {
        // Fallback: look up from static courseHierarchyData
        const mockCourse = coursesData.find(
          c => c.id === id || String(c.id) === String(id) || String(c._id) === String(id)
        );
        if (mockCourse) {
          setCourse({
            _id: mockCourse.id,
            name: mockCourse.name || mockCourse.title,
            instructor: mockCourse.instructor,
            duration: mockCourse.duration,
            level: mockCourse.level,
            description: mockCourse.desc || mockCourse.description,
            skills: mockCourse.skills,
            image: mockCourse.image,
            modules: mockCourse.modules || []
          });
          const courseMods = mockCourse.modules || [];
          const formattedMods = courseMods.map((mod, modIdx) => ({
            _id: mod.id || `m-${modIdx}`,
            name: mod.name,
            order: modIdx + 1,
            submodules: (mod.submodules || []).map((sub, subIdx) => ({
              _id: sub.id || `sm-${modIdx}-${subIdx}`,
              name: sub.name,
              order: subIdx + 1
            }))
          }));
          setModules(formattedMods);
          if (formattedMods.length > 0) {
            setExpandedModules({ [formattedMods[0]._id]: true });
          }
          const isMockEnrolled = localStorage.getItem(`enrolled_${id}`) === 'true';
          if (isMockEnrolled) {
            const savedProgress = parseInt(localStorage.getItem(`progress_${id}`) || '0', 10);
            const savedCompletedList = JSON.parse(localStorage.getItem(`completed_subs_${id}`) || '[]');
            setEnrollment({
              _id: `mock_enroll_${id}`,
              progress: savedProgress,
              completed: savedProgress === 100,
              completedSubModules: savedCompletedList
            });
            setIsEnrolled(true);
          }
        } else {
          setErrorText('Mock course not found.');
        }
        setLoading(false);
        return;
      }

      // ── STEP 1: Resolve real course document via trackId slug ──────────────
      // The URL param `id` is a frontend slug (e.g. 'front-end').
      // We query courses by trackId to get the real course with its MongoDB _id.
      console.debug(`[CourseDetails] GET /content/courses?trackId=${id}`);
      const courseRes = await fetch(
        `${apiConfig.courses}?trackId=${encodeURIComponent(id)}`,
        { headers: getHeaders(token) }
      );
      const courseData = await courseRes.json();
      console.debug(`[CourseDetails] courses response:`, courseRes.status, courseData);

      if (!courseRes.ok) {
        setErrorText(courseData.error || `Failed to load course (HTTP ${courseRes.status}).`);
        setLoading(false);
        return;
      }

      const courseList = courseData.courses || courseData.data || (Array.isArray(courseData) ? courseData : []);
      const found = courseList[0];   // use the first course under this track

      if (!found) {
        setErrorText('No course found for this track. Please check back later.');
        setLoading(false);
        return;
      }

      console.debug(`[CourseDetails] resolved course._id="${found._id}", name="${found.name}"`);
      setCourse(found);

      // ── STEP 2: Check existing enrollment using real course._id ───────────
      if (token) {
        try {
          const enrollRes = await fetch(apiConfig.myEnrollments, { headers: getHeaders(token) });
          const enrollData = await enrollRes.json();
          const enrollmentsList = (
            enrollData.enrollments ||
            (Array.isArray(enrollData.data) ? enrollData.data : []) ||
            (Array.isArray(enrollData) ? enrollData : [])
          );
          const active = enrollmentsList.find(e => {
            const cid = e.courseId?._id || e.courseId?.id || e.courseId;
            // Match against the real _id OR the slug (belt-and-suspenders)
            return String(cid) === String(found._id) || String(cid) === String(id);
          });
          if (active) {
            setEnrollment({ ...active, progress: active.progressPercentage || active.progress || 0 });
            setIsEnrolled(true);
          }
        } catch (enrollErr) {
          console.warn('[CourseDetails] Could not fetch enrollments:', enrollErr);
        }
      }
    } catch (err) {
      console.error('[CourseDetails] loadCourseData error:', err);
      setErrorText('Error communicating with the course server.');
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
        const modsWithSubs = await Promise.all(mods.map(async (mod) => {
          try {
            const subRes = await fetch(`${apiConfig.subModules}?moduleId=${mod._id}`, { headers: getHeaders(token) });
            const subData = await subRes.json();
            return { ...mod, submodules: subData.subModules || subData || [] };
          } catch {
            return { ...mod, submodules: [] };
          }
        }));
        const sorted = modsWithSubs.sort((a, b) => a.order - b.order);
        setModules(sorted);
        // Expand first module by default
        if (sorted.length > 0) {
          setExpandedModules({ [sorted[0]._id]: true });
        }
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
    if (!selectedSubModule) return;

    if (isMock) {
      setLoadingContent(true);
      const nameLower = selectedSubModule.name.toLowerCase();
      const isVideo = nameLower.includes('video') || selectedSubModule._id?.includes('-sm4') || selectedSubModule._id?.includes('-sm5') || nameLower.includes('2.');
      const isAssignment = nameLower.includes('assignment') || selectedSubModule._id?.includes('-sm6') || nameLower.includes('3.');
      const isQuiz = nameLower.includes('quiz') || selectedSubModule._id?.includes('-sm7') || nameLower.includes('4.');
      const isProject = nameLower.includes('project') || selectedSubModule._id?.includes('-sm8') || nameLower.includes('5.');
      const isAssessment = nameLower.includes('assessment') || selectedSubModule._id?.includes('-sm5') || nameLower.includes('4.');
      const isMockTest = nameLower.includes('mock test') || selectedSubModule._id?.includes('-sm5') || nameLower.includes('4.');

      // Match course specific video URL
      let embedUrl = 'https://www.youtube.com/embed/qz0aGYrrlhU'; // Default
      if (id === 'css') embedUrl = 'https://www.youtube.com/embed/yfoY53QXEnI';
      else if (id === 'javascript') embedUrl = 'https://www.youtube.com/embed/W6NZfCO5SIk';
      else if (id === 'react') embedUrl = 'https://www.youtube.com/embed/Ke90Tje7VS0';
      else if (id === 'nodejs' || id === 'expressjs') embedUrl = 'https://www.youtube.com/embed/ENrzD9HAZK4';
      else if (id === 'mongodb') embedUrl = 'https://www.youtube.com/embed/ofme2o290Y4';
      else if (id === 'sql') embedUrl = 'https://www.youtube.com/embed/HXV3zeQKqGY';
      else if (id?.includes('science')) embedUrl = 'https://www.youtube.com/embed/ua-CiDNNj30';
      else if (id?.includes('intelligence')) embedUrl = 'https://www.youtube.com/embed/JMUxmLguRIo';
      else if (id?.includes('cloud')) embedUrl = 'https://www.youtube.com/embed/3hLmDS179YE';
      else if (id?.includes('cyber')) embedUrl = 'https://www.youtube.com/embed/inWWhr5tnEA';

      const timer = setTimeout(() => {
        setSubModuleContent({
          videos: isVideo ? [{
            title: selectedSubModule.name,
            videoUrl: embedUrl,
            duration: 10 + Math.floor(Math.random() * 15)
          }] : [],
          assignments: (isAssignment || isProject || isQuiz || isAssessment || isMockTest) ? [{
            title: selectedSubModule.name,
            description: isQuiz ? `Welcome to the ${selectedSubModule.name}. Answer all questions within the allowed time limit.`
              : isMockTest ? `Prepare yourself for the final evaluation mock assessment. Full length questionnaire.`
                : isProject ? `Capstone evaluation: build and deploy the complete system, then provide your live hosted domain and GitHub repository.`
                  : `Practical session: Complete the tasks mentioned in the lesson guide for ${selectedSubModule.name} and submit your zip file/document.`,
            maxMarks: 100
          }] : []
        });
        setLoadingContent(false);
      }, 300);

      return () => clearTimeout(timer);
    }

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
  }, [selectedSubModule, isMock, token, id]);

  //  FIX: use course._id (already resolved in loadCourseData) instead of the
  //  URL slug `id`. Sending the slug caused POST /enrollments → 404.
  //
  const handleEnroll = async () => {
    if (!token && !isMock) {
      showToast('Please log in to enroll.', 'info');
      navigate('/login');
      return;
    }
    setIsEnrolling(true);
    try {
      if (isMock) {
        setIsEnrolled(true);
        localStorage.setItem(`enrolled_${id}`, 'true');
        localStorage.setItem(`progress_${id}`, '0');
        localStorage.setItem(`completed_subs_${id}`, JSON.stringify([]));
        setEnrollment({ _id: `mock_enroll_${id}`, progress: 0, completed: false, completedSubModules: [] });
        showToast('🎉 Successfully enrolled! Select a lesson to begin.', 'success');
        navigate(`/player/${id}`, { state: { fromPath } });
        return;
      }

      // Use the real MongoDB _id already stored in `course` state
      // (resolved in loadCourseData via GET /content/courses?trackId=<slug>)
      const realCourseId = course?._id;
      if (!realCourseId) {
        showToast('Course data not loaded yet. Please wait and try again.', 'error');
        return;
      }

      console.debug(`[Enroll] POST /enrollments { courseId: "${realCourseId}" }`);

      const res = await fetch(apiConfig.enrollments, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify({ courseId: realCourseId }),
      });
      const data = await res.json();
      console.debug(`[Enroll] response status=${res.status}`, data);

      if (res.status === 201 || res.ok || data.success) {
        const active = data.enrollment || data;
        setEnrollment({ ...active, progress: active.progressPercentage || active.progress || 0 });
        setIsEnrolled(true);
        showToast('🎉 Successfully enrolled! Select a lesson to begin.', 'success');
        loadModules();
        navigate(`/player/${id}`, { state: { fromPath } });
        return;
      }

      const errMsg = data.error || data.message || '';
      if (res.status === 409 || errMsg.toLowerCase().includes('already')) {
        setIsEnrolled(true);
        showToast('You are already enrolled in this course.', 'info');
      } else if (res.status === 401) {
        showToast('Session expired. Please log in again.', 'error');
        navigate('/login');
      } else if (res.status === 403) {
        showToast('You do not have permission to enroll.', 'error');
      } else if (res.status === 404) {
        showToast('Course not found on the server. Please contact support.', 'error');
      } else if (res.status >= 500) {
        showToast('Server error. Please try again in a moment.', 'error');
      } else {
        showToast(errMsg || 'Failed to enroll. Please try again.', 'error');
      }
    } catch (err) {
      console.error('[Enroll] error:', err);
      showToast('Network error. Check your connection and try again.', 'error');
    } finally {
      setIsEnrolling(false);
    }
  };


  // Complete SubModule handler
  const handleCompleteSubModule = async (subModId) => {
    if (enrollment?.completedSubModules?.includes(subModId)) {
      return; // Already completed
    }
    try {
      if (isMock) {
        // Calculate mock progress percentage based on all submodules
        const allSubsList = modules.flatMap(m => m.submodules);
        const totalSubs = allSubsList.length || 1;

        const completedSubs = enrollment?.completedSubModules || [];
        let nextSubs = [...completedSubs];
        if (!nextSubs.includes(subModId)) {
          nextSubs.push(subModId);
        }

        const nextProgress = Math.min(100, Math.round((nextSubs.length / totalSubs) * 100));

        // Save mock states to local storage
        localStorage.setItem(`progress_${id}`, String(nextProgress));
        localStorage.setItem(`completed_subs_${id}`, JSON.stringify(nextSubs));

        setEnrollment(prev => ({
          ...prev,
          completedSubModules: nextSubs,
          progress: nextProgress,
          completed: nextProgress === 100
        }));
        showToast(nextProgress === 100 ? '🎉 Course complete! You can now claim your certificate.' : '✅ Lesson marked as complete!', 'success');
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
        const updated = data.enrollment || data.updatedEnrollment || data;
        setEnrollment(prev => ({
          ...prev,
          progress: updated.progressPercentage || updated.progress || prev.progress,
          completed: updated.completed || prev.completed,
          completedSubModules: updated.completedSubModules || prev.completedSubModules || []
        }));
        showToast('✅ Progress updated!', 'success');
      } else {
        showToast(data.error || 'Failed to update progress.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Server error. Please try again.', 'error');
    }
  };

  // Generate Certificate
  const handleGenerateCertificate = async () => {
    setIsGeneratingCert(true);
    try {
      if (isMock) {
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

  // Notes submission handler
  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    const note = {
      id: Math.random().toString(36).substring(2, 8),
      text: newNote,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toLocaleDateString()
    };
    setNotesList([note, ...notesList]);
    setNewNote('');
  };

  // Delete note handler
  const handleDeleteNote = (noteId) => {
    setNotesList(notesList.filter(n => n.id !== noteId));
  };

  const toggleModuleExpand = (modId) => {
    setExpandedModules(prev => ({ ...prev, [modId]: !prev[modId] }));
  };

  // Resolve parent domain name for breadcrumbs
  const getParentDomainName = () => {
    if (fromPath && fromPath.length >= 3) {
      const deptObj = departmentData.find(d => d.id === fromPath[0]);
      const catObj = deptObj?.categories.find(c => c.id === fromPath[1]);
      if (catObj?.domains) {
        const domObj = catObj.domains.find(d => d.id === fromPath[2]);
        return domObj ? domObj.name : 'Domain';
      }
    }
    if (fromPath && fromPath.length >= 2) {
      const deptObj = departmentData.find(d => d.id === fromPath[0]);
      const catObj = deptObj?.categories.find(c => c.id === fromPath[1]);
      return catObj ? catObj.name : 'Tracks';
    }
    return 'Frontend Development'; // Fallback text
  };

  if (loading) {
    return (
      <div className="course-details-page section" style={{ textAlign: 'center' }}>
        <div className="container" style={{ padding: '80px 0' }}>
          <div className="adm-spinner" style={{ margin: '0 auto 16px' }} />
          <h3>Loading academic syllabus roadmap...</h3>
        </div>
      </div>
    );
  }

  if (errorText || !course) {
    return (
      <div className="course-details-error section">
        <div className="container error-container" style={{ textAlign: 'center' }}>
          <h2>⚠️ Track Directory Error</h2>
          <p>{errorText || "The selected course syllabus could not be retrieved."}</p>
          <Link to="/courses" className="btn btn-primary" style={{ marginTop: '20px' }}>
            Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  const isCompleted = enrollment?.progress === 100 || enrollment?.completed;

  // Render component views based on pathname route
  return (
    <div className="course-details-page">
      <ToastNotification toasts={toasts} onRemove={removeToast} />

      {/* ────────────────────────────────────────────────
         CASE A: COURSE PLAYER (Path start with /player/)
         ──────────────────────────────────────────────── */}
      {isPlayerRoute ? (
        <div className="player-layout">

          {/* ─────────────────────────────────────────────
               PREMIUM LEFT SIDEBAR
              ───────────────────────────────────────────── */}
          <div className="player-sidebar">
            {/* Sidebar Header */}
            <div className="psb-header">
              <button
                className="psb-back-btn"
                onClick={() => navigate(`/courses/${id}`, { state: { fromPath } })}
              >
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
                  <path d="M19 12H5M12 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Back to Course
              </button>
              <h3 className="psb-course-title">{course.name}</h3>

              {/* Progress Ring + Stats */}
              <div className="psb-progress-wrap">
                <div className="psb-progress-ring-container">
                  <svg className="psb-ring" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="27" stroke="rgba(255,255,255,0.1)" strokeWidth="5" fill="none" />
                    <circle
                      cx="32" cy="32" r="27"
                      stroke="#6366f1"
                      strokeWidth="5"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 27}`}
                      strokeDashoffset={`${2 * Math.PI * 27 * (1 - (enrollment?.progress || 0) / 100)}`}
                      style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.34,1.56,0.64,1)', transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                    />
                  </svg>
                  <span className="psb-ring-pct">{enrollment?.progress || 0}%</span>
                </div>
                <div className="psb-progress-stats">
                  <div className="psb-stat-row">
                    <span className="psb-stat-num">{enrollment?.completedSubModules?.length || 0}</span>
                    <span className="psb-stat-label">Completed</span>
                  </div>
                  <div className="psb-stat-divider" />
                  <div className="psb-stat-row">
                    <span className="psb-stat-num">{modules.reduce((acc, m) => acc + (m.submodules?.length || 0), 0)}</span>
                    <span className="psb-stat-label">Total Lessons</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modules List */}
            <div className="player-modules-list">
              {loadingModules ? (
                <div className="psb-loading">
                  <div className="psb-spinner" />
                  <span>Loading curriculum...</span>
                </div>
              ) : modules.length === 0 ? (
                <div className="psb-empty">
                  <span className="psb-empty-icon">📚</span>
                  <p>No lessons uploaded yet.</p>
                </div>
              ) : (
                modules.map((mod, modIdx) => {
                  const isExpanded = !!expandedModules[mod._id];
                  const subCount = mod.submodules?.length || 0;
                  const completedCount = (mod.submodules || []).filter(s => enrollment?.completedSubModules?.includes(s._id)).length;
                  const modProgress = subCount > 0 ? Math.round((completedCount / subCount) * 100) : 0;
                  const isModCompleted = subCount > 0 && completedCount === subCount;
                  const isModInProgress = completedCount > 0 && completedCount < subCount;

                  return (
                    <div key={mod._id} className="psb-module">
                      {/* Module Header (Accordion Toggle) */}
                      <button
                        className={`psb-mod-header ${isExpanded ? 'expanded' : ''} ${isModCompleted ? 'completed' : isModInProgress ? 'in-progress' : ''}`}
                        onClick={() => toggleModuleExpand(mod._id)}
                      >
                        {/* Left: Number Badge + Title */}
                        <div className="psb-mod-left">
                          <span className={`psb-mod-num ${isModCompleted ? 'num-done' : isModInProgress ? 'num-active' : ''}`}>
                            {isModCompleted ? (
                              <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            ) : String(modIdx + 1).padStart(2, '0')}
                          </span>
                          <div className="psb-mod-info">
                            <span className="psb-mod-title">{mod.name}</span>
                            <span className="psb-mod-meta">{subCount} lessons{mod.duration ? ` · ${mod.duration}` : ''}</span>
                          </div>
                        </div>

                        {/* Right: Progress + Chevron */}
                        <div className="psb-mod-right">
                          {subCount > 0 && (
                            <span className={`psb-mod-pct ${isModCompleted ? 'pct-done' : isModInProgress ? 'pct-active' : ''}`}>
                              {modProgress}%
                            </span>
                          )}
                          <svg
                            className={`psb-chevron ${isExpanded ? 'rotated' : ''}`}
                            width="16" height="16" fill="none" viewBox="0 0 24 24"
                          >
                            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                      </button>

                      {/* Module Progress Bar */}
                      {isExpanded && subCount > 0 && (
                        <div className="psb-mod-progress-bar">
                          <div className="psb-mod-progress-fill" style={{
                            width: `${modProgress}%`,
                            background: isModCompleted ? '#10b981' : '#6366f1'
                          }} />
                        </div>
                      )}

                      {/* Lesson Items */}
                      {isExpanded && (
                        <div className="psb-lessons">
                          {mod.submodules?.map((sub, subIdx) => {
                            const isSelected = selectedSubModule?._id === sub._id;
                            const isDone = enrollment?.completedSubModules?.includes(sub._id);

                            return (
                              <button
                                key={sub._id}
                                className={`psb-lesson-row ${isSelected ? 'selected' : ''} ${isDone ? 'done' : ''}`}
                                onClick={() => setSelectedSubModule({ ...sub, moduleId: mod._id })}
                              >
                                {/* Icon */}
                                <span className={`psb-lesson-icon ${isDone ? 'icon-done' : isSelected ? 'icon-active' : 'icon-default'}`}>
                                  {isDone ? (
                                    <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#10b981" /><path d="M8 12l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                  ) : isSelected ? (
                                    <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#6366f1" /><path d="M10 8l6 4-6 4V8z" fill="white" /></svg>
                                  ) : (
                                    <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" /><path d="M10 8l6 4-6 4V8z" fill="rgba(255,255,255,0.3)" /></svg>
                                  )}
                                </span>

                                {/* Lesson Name */}
                                <span className="psb-lesson-name">{sub.name}</span>

                                {/* Duration pill */}
                                {sub.duration && (
                                  <span className="psb-lesson-dur">{sub.duration}</span>
                                )}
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

            {/* Certificate Shortcut if complete */}
            {(enrollment?.progress === 100 || enrollment?.completed) && (
              <div className="psb-cert-banner">
                <span>🎉</span>
                <div>
                  <strong>Course Complete!</strong>
                  <p>Claim your certificate below.</p>
                </div>
              </div>
            )}
          </div>

          {/* Video Player & Lesson Content on the RIGHT */}
          <div className="player-main">

            {/* Top Navigation inside Course Player */}
            <div className="player-top-nav">
              <div className="player-nav-left">
                <button
                  onClick={() => navigate(`/courses/${id}`, { state: { fromPath } })}
                  className="player-nav-back-btn"
                >
                  ← Back to {getParentDomainName()}
                </button>
                <div className="player-nav-title-group">
                  <h3>{course.name}</h3>
                  <span>{getParentDomainName()} Stream</span>
                </div>
              </div>
              <div className="player-nav-right">
                <span className="player-nav-pct">Course Progress: {enrollment?.progress || 0}%</span>
              </div>
            </div>

            <div className="player-content-wrapper">
              {selectedSubModule ? (
                <div>

                  {/* Video Box Container */}
                  <div className="player-video-box">
                    {loadingContent ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '420px', background: '#0f172a' }}>
                        <div className="adm-spinner" />
                      </div>
                    ) : subModuleContent.videos.length > 0 ? (
                      <CustomVideoPlayer
                        video={subModuleContent.videos[0]}
                        subModuleId={selectedSubModule._id}
                        onVideoEnded={() => handleCompleteSubModule(selectedSubModule._id)}
                      />
                    ) : (
                      <div className="player-video-placeholder">
                        <span style={{ fontSize: '4.5rem', marginBottom: '16px' }}>📺</span>
                        <h4>No video attached to this sub-module</h4>
                        <p>Read the handbook sections or complete the assignments below.</p>
                      </div>
                    )}
                  </div>

                  {/* Player Content Tabs (Description, Notes, Resources) */}
                  <div className="player-tabs-bar">
                    <button
                      className={`player-tab-btn ${activePlayerTab === 'description' ? 'active' : ''}`}
                      onClick={() => setActivePlayerTab('description')}
                    >
                      Description & Tasks
                    </button>
                    <button
                      className={`player-tab-btn ${activePlayerTab === 'notes' ? 'active' : ''}`}
                      onClick={() => setActivePlayerTab('notes')}
                    >
                      Notes ({notesList.length})
                    </button>
                    <button
                      className={`player-tab-btn ${activePlayerTab === 'resources' ? 'active' : ''}`}
                      onClick={() => setActivePlayerTab('resources')}
                    >
                      Resources
                    </button>
                  </div>

                  <div className="player-tab-content-panel">

                    {/* Active Tab: Description */}
                    {activePlayerTab === 'description' && (
                      <div>
                        <h2 className="player-lesson-title">{selectedSubModule.name}</h2>
                        <p style={{ color: 'var(--text-dark)', lineHeight: '1.6', fontSize: '1rem', marginBottom: '24px' }}>
                          This lesson covers the fundamentals of {selectedSubModule.name}. Review the learning resources, take key notes, and complete the tasks required below.
                        </p>

                        {subModuleContent.assignments.length > 0 && (
                          <div style={{ background: '#f5f3ff', border: '1px solid var(--accent-purple-light)', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
                            <h5 style={{ fontWeight: '800', margin: '0 0 8px 0', fontSize: '1.05rem', color: 'var(--primary-purple)' }}>📋 Lesson Assignment</h5>
                            <p style={{ margin: '0 0 16px 0', fontSize: '0.95rem', color: 'var(--text-dark)', lineHeight: '1.5' }}>
                              <strong>{subModuleContent.assignments[0].title}:</strong> {subModuleContent.assignments[0].description} (Max Marks: {subModuleContent.assignments[0].maxMarks || 100})
                            </p>
                          </div>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                          {enrollment?.completedSubModules?.includes(selectedSubModule._id) ? (
                            <span style={{ padding: '10px 20px', background: '#d1fae5', color: '#065f46', fontSize: '0.95rem', borderRadius: '8px', fontWeight: 'bold' }}>
                              ✔️ Completed Lesson
                            </span>
                          ) : (
                            <button
                              onClick={() => handleCompleteSubModule(selectedSubModule._id)}
                              className="btn btn-primary"
                              style={{ padding: '12px 24px', fontSize: '0.95rem' }}
                            >
                              Complete Lesson & Update Progress
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Active Tab: Notes */}
                    {activePlayerTab === 'notes' && (
                      <div>
                        <form onSubmit={handleAddNote} className="notes-input-area">
                          <textarea
                            className="notes-textarea"
                            placeholder="Add a new study note for this lesson..."
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                            required
                          />
                          <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end', padding: '10px 20px' }}>
                            Add Lesson Note
                          </button>
                        </form>

                        <div className="notes-history-list">
                          {notesList.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text-muted)' }}>
                              No study notes saved for this track yet. Write a note above to record.
                            </div>
                          ) : (
                            notesList.map((note) => (
                              <div key={note.id} className="note-item">
                                <div className="note-item-header">Recorded on {note.date} at {note.time}</div>
                                <div style={{ color: 'var(--text-dark)', whiteSpace: 'pre-wrap' }}>{note.text}</div>
                                <button className="note-item-delete" onClick={() => handleDeleteNote(note.id)}>Delete</button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}

                    {/* Active Tab: Resources */}
                    {activePlayerTab === 'resources' && (
                      <div>
                        <h4 style={{ fontWeight: '800', marginBottom: '16px', color: 'var(--text-dark)' }}>Supplementary Resources</h4>
                        <div className="resources-list">
                          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="resource-link-card">
                            📦 GitHub Repository Sample Template
                          </a>
                          <a href="https://developer.mozilla.org" target="_blank" rel="noopener noreferrer" className="resource-link-card">
                            🌐 Official Language Documentation Cheat Sheet
                          </a>
                          <a href="https://w3schools.com" target="_blank" rel="noopener noreferrer" className="resource-link-card">
                            📚 Interactive Playground Practice Handbook
                          </a>
                        </div>
                      </div>
                    )}

                  </div>

                </div>
              ) : (
                <div className="player-intro-box">
                  <h2>Welcome to {course.name}!</h2>
                  <p>Select any submodule from the roadmap sidebar on the left to begin watching lessons, reviewing assignments, and progressing towards your certification.</p>
                  <div style={{ width: '100%', maxWidth: '400px', backgroundColor: 'var(--border-gray)', height: '10px', borderRadius: '5px', overflow: 'hidden', marginTop: '20px' }}>
                    <div style={{ width: `${enrollment?.progress || 0}%`, height: '100%', backgroundColor: 'var(--primary-purple)', transition: 'width 0.4s ease' }} />
                  </div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 'bold', marginTop: '8px' }}>
                    Course Completed: {enrollment?.progress || 0}%
                  </span>

                  {/* Claim Certificate Banner */}
                  {isCompleted && (
                    <div style={{ marginTop: '40px', padding: '30px', background: 'linear-gradient(135deg, #f5f3ff 0%, #ddd6fe 100%)', border: '2px solid var(--primary-purple)', borderRadius: '16px', textAlign: 'center', width: '100%', maxWidth: '500px' }}>
                      <h3 style={{ color: 'var(--primary-purple)', fontWeight: '800', marginBottom: '8px' }}>🎉 Course Completed!</h3>
                      <p style={{ fontSize: '0.95rem', color: 'var(--text-dark)', marginBottom: '16px' }}>
                        You have successfully finished all modules. Generate your certificate of completion below.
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

          </div>
        </div>
      ) : (

        /* ────────────────────────────────────────────────
         CASE B: TRACK DETAILS (Landing details catalog view)
         ──────────────────────────────────────────────── */
        <>
          {/* Professional Back button on top-left returns to courses list */}
          <div className="track-back-btn-container">
            <button
              onClick={() => navigate('/courses', { state: { restorePath: fromPath } })}
              className="track-back-btn"
            >
              ← Back to {getParentDomainName()}
            </button>
          </div>

          {/* Banner section */}
          <div className="track-detail-banner-wrap">
            <div className="track-detail-banner-overlay"></div>
            <img src={course.image || getCourseImage(course.name)} alt={course.name} className="track-detail-banner-img" />
            <div className="track-detail-banner-content">
              <div className="track-detail-badge">{course.level || 'Academic Program'}</div>
              <h1 className="track-detail-name">{course.name}</h1>
              <p className="track-detail-desc">
                Instructed by <strong>{course.instructor || 'Faculty Staff'}</strong>
              </p>
            </div>
          </div>

          {/* Details Overview grid */}
          <div className="track-main-container">

            {/* Left Column: Description & Syllabus accordions */}
            <div className="track-overview-card">
              <h2 className="track-card-title">Track Description</h2>
              <p style={{ fontSize: '1.05rem', color: 'var(--text-dark)', lineHeight: '1.7', fontWeight: '500' }}>
                {course.description}
              </p>

              <div className="track-specs-grid">
                <div className="track-spec-item">
                  <span className="track-spec-label">Duration</span>
                  <span className="track-spec-value">{course.duration || 'Self-paced'}</span>
                </div>
                <div className="track-spec-item">
                  <span className="track-spec-label">Instructor</span>
                  <span className="track-spec-value">{course.instructor || 'LMS Faculty'}</span>
                </div>
                <div className="track-spec-item">
                  <span className="track-spec-label">Difficulty Level</span>
                  <span className="track-spec-value">{course.level || 'Intermediate'}</span>
                </div>
              </div>

              {/* Syllabus roadmap listing in track details */}
              <div style={{ marginTop: '20px' }}>
                <h3 style={{ fontWeight: '800', fontSize: '1.2rem', marginBottom: '16px' }}>Roadmap Syllabus</h3>
                <div className="detail-syllabus-list">
                  {modules.map((mod) => (
                    <div key={mod._id} className="detail-module-row">
                      <div className="detail-module-name">{mod.name}</div>
                      <div className="detail-submodules-list">
                        {mod.submodules?.map((sub) => (
                          <div key={sub._id} className="detail-submodule-item">
                            <span>•</span> {sub.name}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: CTA & Action Box */}
            <div className="track-action-card">
              <h3 className="track-action-heading">Explore Syllabus</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                Enroll to unlock video lessons, exercises, assessments, and claim your official certificate of completion.
              </p>

              {isEnrolled ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--primary-purple)', marginBottom: '4px' }}>
                      <span>Progress</span>
                      <span>{enrollment?.progress || 0}%</span>
                    </div>
                    <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--border-gray)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${enrollment?.progress || 0}%`, height: '100%', backgroundColor: 'var(--primary-purple)' }} />
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/player/${id}`, { state: { fromPath } })}
                    className="btn btn-primary track-enroll-btn"
                  >
                    [ Start Learning ]
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleEnroll}
                  disabled={isEnrolling}
                  className="btn btn-primary track-enroll-btn"
                >
                  {isEnrolling ? 'Processing Enrollment...' : 'Enroll in Track'}
                </button>
              )}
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
