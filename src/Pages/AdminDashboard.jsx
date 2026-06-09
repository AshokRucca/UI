import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import apiConfig, { getHeaders } from '../services/api';
import './AdminDashboard.css';
import './Login.css';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const shortId = (id) => {
  if (!id) return '????';
  let cleanId = id;
  if (typeof id === 'object') {
    cleanId = id._id || id.id || '';
  }
  if (typeof cleanId !== 'string') {
    cleanId = String(cleanId);
  }
  return cleanId ? cleanId.slice(-4).toUpperCase() : '????';
};

// ─── Modal ────────────────────────────────────────────────────────────────────
const Modal = ({ isOpen, title, children, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal-header">
          <h3>{title}</h3>
          <button className="adm-modal-close" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
};

// ─── UserCard Component ───────────────────────────────────────────────────────
const UserCard = ({ user }) => {
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=c084fc&color=581c87&size=80`;

  return (
    <div className="adm-card">
      <div className="adm-card-top">
        <img className="adm-avatar" src={avatarUrl} alt="avatar" />
        <span className="adm-db-id">USER ID: {shortId(user._id)}</span>
      </div>
      <div className="adm-card-body">
        <div className="adm-field">
          <span className="adm-label">NAME:</span>
          <span className="adm-value">{user.name}</span>
        </div>
        <div className="adm-field">
          <span className="adm-label">EMAIL:</span>
          <span className="adm-value">{user.email}</span>
        </div>
        <div className="adm-field">
          <span className="adm-label">ROLE:</span>
          <span className="adm-value" style={{ textTransform: 'uppercase', color: '#7c3aed', fontWeight: 'bold' }}>{user.role}</span>
        </div>
        <div className="adm-field">
          <span className="adm-label">STATUS:</span>
          <span className="adm-value" style={{ color: user.isVerified ? '#2ecc71' : '#e67e22' }}>
            {user.isVerified ? 'Verified' : 'Pending Verification'}
          </span>
        </div>
      </div>
    </div>
  );
};

// ─── RegistrationCard Component ────────────────────────────────────────────────
const RegistrationCard = ({ reg, onProvision, onDelete }) => {
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(reg.studentName || reg.name || 'User')}&background=e2e8f0&color=64748b&size=80`;
  const displayName = reg.studentName || reg.name || 'N/A';

  return (
    <div className="adm-card">
      <button className="adm-delete-badge" onClick={() => onDelete(reg._id)}>
        Dismiss
      </button>
      <div className="adm-card-top">
        <img className="adm-avatar" src={avatarUrl} alt="avatar" />
        <span className="adm-db-id">REG ID: {shortId(reg._id)}</span>
      </div>
      <div className="adm-card-body">
        <div className="adm-field">
          <span className="adm-label">NAME:</span>
          <span className="adm-value">{displayName}</span>
        </div>
        <div className="adm-field">
          <span className="adm-label">EMAIL:</span>
          <span className="adm-value">{reg.email}</span>
        </div>
        <div className="adm-field">
          <span className="adm-label">EVENT ID:</span>
          <span className="adm-value">{shortId(reg.eventId)}</span>
        </div>
        <button 
          className="adm-btn adm-btn-dark" 
          style={{ marginTop: '8px', padding: '6px 12px', fontSize: '0.75rem' }}
          onClick={() => onProvision(displayName, reg.email)}
        >
          Provision Account
        </button>
      </div>
    </div>
  );
};

// ─── Main Admin Dashboard ──────────────────────────────────────────────────────
const AdminDashboard = () => {
  const { user, token, loading, login } = useContext(AuthContext);
  const navigate = useNavigate();

  // Local state for admin login
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Navigation tabs: 'registrations', 'users', 'events', 'hierarchy', 'content', 'enrollments'
  const [activeTab, setActiveTab] = useState('registrations');

  const [registrations, setRegistrations] = useState([]);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState('');

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [createResult, setCreateResult] = useState(null);

  // Events modal state
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null); // null for create, eventObj for edit
  const [eventTitle, setEventTitle] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [isSavingEvent, setIsSavingEvent] = useState(false);

  // Filter terms
  const [deleteByName, setDeleteByName] = useState('');
  const [deleteByEmail, setDeleteByEmail] = useState('');

  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Hierarchy & Course Content states
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [domains, setDomains] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [courses, setCourses] = useState([]);
  const [modules, setModules] = useState([]);
  const [subModules, setSubModules] = useState([]);
  const [videos, setVideos] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [enrolledStudents, setEnrolledStudents] = useState([]);

  // Selected hierarchy/content IDs
  const [selDeptId, setSelDeptId] = useState('');
  const [selCatId, setSelCatId] = useState('');
  const [selDomainId, setSelDomainId] = useState('');
  const [selTrackId, setSelTrackId] = useState('');
  const [selCourseId, setSelCourseId] = useState('');
  const [selModuleId, setSelModuleId] = useState('');
  const [selSubModuleId, setSelSubModuleId] = useState('');

  // Universal Hierarchy & Content Modal fields
  const [createModalType, setCreateModalType] = useState(null); // 'department' | 'category' | 'domain' | 'track' | 'course' | 'module' | 'submodule' | 'video' | 'assignment' | null
  const [hierarchyName, setHierarchyName] = useState('');
  const [hierarchyDesc, setHierarchyDesc] = useState('');
  const [courseDuration, setCourseDuration] = useState('8 Weeks');
  const [courseInstructor, setCourseInstructor] = useState('');
  const [courseStatus, setCourseStatus] = useState('active');
  const [orderIndex, setOrderIndex] = useState('1');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoDuration, setVideoDuration] = useState('15');
  const [assignmentMaxMarks, setAssignmentMaxMarks] = useState('100');

  const fetchDepartments = useCallback(async () => {
    try {
      const res = await fetch(apiConfig.departments, { headers: getHeaders(token) });
      const data = await res.json();
      if (res.ok || data.success) {
        setDepartments(data.departments || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : [])));
      }
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  const fetchCategories = useCallback(async (deptId) => {
    if (!deptId) return;
    try {
      const res = await fetch(`${apiConfig.categories}?departmentId=${deptId}`, { headers: getHeaders(token) });
      const data = await res.json();
      if (res.ok || data.success) {
        setCategories(data.categories || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : [])));
      }
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  const fetchDomains = useCallback(async (catId) => {
    if (!catId) return;
    try {
      const res = await fetch(`${apiConfig.domains}?categoryId=${catId}`, { headers: getHeaders(token) });
      const data = await res.json();
      if (res.ok || data.success) {
        setDomains(data.domains || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : [])));
      }
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  const fetchTracks = useCallback(async (domainId) => {
    if (!domainId) return;
    try {
      const res = await fetch(`${apiConfig.tracks}?domainId=${domainId}`, { headers: getHeaders(token) });
      const data = await res.json();
      if (res.ok || data.success) {
        setTracks(data.tracks || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : [])));
      }
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  const fetchCourses = useCallback(async (trackId) => {
    if (!trackId) return;
    try {
      const res = await fetch(`${apiConfig.courses}?trackId=${trackId}`, { headers: getHeaders(token) });
      const data = await res.json();
      if (res.ok || data.success) {
        setCourses(data.courses || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : [])));
      }
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  const fetchModules = useCallback(async (courseId) => {
    if (!courseId) return;
    try {
      const res = await fetch(`${apiConfig.modules}?courseId=${courseId}`, { headers: getHeaders(token) });
      const data = await res.json();
      if (res.ok || data.success) {
        setModules(data.modules || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : [])));
      }
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  const fetchSubModules = useCallback(async (moduleId) => {
    if (!moduleId) return;
    try {
      const res = await fetch(`${apiConfig.subModules}?moduleId=${moduleId}`, { headers: getHeaders(token) });
      const data = await res.json();
      if (res.ok || data.success) {
        setSubModules(data.subModules || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : [])));
      }
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  const fetchVideos = useCallback(async (subModuleId) => {
    if (!subModuleId) return;
    try {
      const res = await fetch(`${apiConfig.videos}?subModuleId=${subModuleId}`, { headers: getHeaders(token) });
      const data = await res.json();
      if (res.ok || data.success) {
        setVideos(data.videos || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : [])));
      }
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  const fetchAssignments = useCallback(async (moduleId) => {
    if (!moduleId) return;
    try {
      const res = await fetch(`${apiConfig.assignments}?moduleId=${moduleId}`, { headers: getHeaders(token) });
      const data = await res.json();
      if (res.ok || data.success) {
        setAssignments(data.assignments || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : [])));
      }
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  const fetchEnrolledStudents = useCallback(async (courseId) => {
    if (!courseId) return;
    try {
      const res = await fetch(apiConfig.courseEnrollments(courseId), { headers: getHeaders(token) });
      const data = await res.json();
      if (res.ok || data.success) {
        setEnrolledStudents(data.enrollments || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : [])));
      }
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchDepartments();
    }
  }, [token, fetchDepartments]);

  useEffect(() => {
    if (selDeptId) {
      fetchCategories(selDeptId);
      setSelCatId('');
      setSelDomainId('');
      setSelTrackId('');
      setSelCourseId('');
    } else {
      setCategories([]);
    }
  }, [selDeptId, fetchCategories]);

  useEffect(() => {
    if (selCatId) {
      fetchDomains(selCatId);
      setSelDomainId('');
      setSelTrackId('');
      setSelCourseId('');
    } else {
      setDomains([]);
    }
  }, [selCatId, fetchDomains]);

  useEffect(() => {
    if (selDomainId) {
      fetchTracks(selDomainId);
      setSelTrackId('');
      setSelCourseId('');
    } else {
      setTracks([]);
    }
  }, [selDomainId, fetchTracks]);

  useEffect(() => {
    if (selTrackId) {
      fetchCourses(selTrackId);
      setSelCourseId('');
    } else {
      setCourses([]);
    }
  }, [selTrackId, fetchCourses]);

  useEffect(() => {
    if (selCourseId) {
      fetchModules(selCourseId);
      setSelModuleId('');
      setSelSubModuleId('');
      if (activeTab === 'enrollments') {
        fetchEnrolledStudents(selCourseId);
      }
    } else {
      setModules([]);
      setEnrolledStudents([]);
    }
  }, [selCourseId, activeTab, fetchModules, fetchEnrolledStudents]);

  useEffect(() => {
    if (selModuleId) {
      fetchSubModules(selModuleId);
      fetchAssignments(selModuleId);
      setSelSubModuleId('');
    } else {
      setSubModules([]);
      setAssignments([]);
    }
  }, [selModuleId, fetchSubModules, fetchAssignments]);

  useEffect(() => {
    if (selSubModuleId) {
      fetchVideos(selSubModuleId);
    } else {
      setVideos([]);
    }
  }, [selSubModuleId, fetchVideos]);

  const handleCreateElementSubmit = async (e) => {
    e.preventDefault();
    if (!createModalType) return;
    
    let url = '';
    let bodyObj = {};
    
    switch (createModalType) {
      case 'department':
        url = apiConfig.departments;
        bodyObj = { name: hierarchyName, description: hierarchyDesc };
        break;
      case 'category':
        url = apiConfig.categories;
        bodyObj = { departmentId: selDeptId, name: hierarchyName, description: hierarchyDesc };
        break;
      case 'domain':
        url = apiConfig.domains;
        bodyObj = { categoryId: selCatId, name: hierarchyName, description: hierarchyDesc };
        break;
      case 'track':
        url = apiConfig.tracks;
        bodyObj = { domainId: selDomainId, name: hierarchyName, description: hierarchyDesc };
        break;
      case 'course':
        url = apiConfig.courses;
        bodyObj = {
          trackId: selTrackId,
          name: hierarchyName,
          description: hierarchyDesc,
          duration: courseDuration || 'Flexible',
          instructor: courseInstructor || 'Staff',
          status: courseStatus || 'active'
        };
        break;
      case 'module':
        url = apiConfig.modules;
        bodyObj = { courseId: selCourseId, name: hierarchyName, order: Number(orderIndex) || 1 };
        break;
      case 'submodule':
        url = apiConfig.subModules;
        bodyObj = { moduleId: selModuleId, name: hierarchyName, order: Number(orderIndex) || 1 };
        break;
      case 'video':
        url = apiConfig.videos;
        bodyObj = { subModuleId: selSubModuleId, title: videoTitle, videoUrl: videoUrl, duration: Number(videoDuration) || 0 };
        break;
      case 'assignment':
        url = apiConfig.assignments;
        bodyObj = { moduleId: selModuleId, title: videoTitle, description: hierarchyDesc, maxMarks: Number(assignmentMaxMarks) || 100 };
        break;
      default:
        return;
    }
    
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify(bodyObj)
      });
      const data = await res.json();
      if (res.ok || data.success) {
        showToast(`${createModalType.toUpperCase()} created successfully!`);
        setCreateModalType(null);
        setHierarchyName('');
        setHierarchyDesc('');
        setCourseDuration('8 Weeks');
        setCourseInstructor('');
        setCourseStatus('active');
        setOrderIndex('1');
        setVideoTitle('');
        setVideoUrl('');
        setVideoDuration('15');
        setAssignmentMaxMarks('100');
        
        if (createModalType === 'department') fetchDepartments();
        if (createModalType === 'category') fetchCategories(selDeptId);
        if (createModalType === 'domain') fetchDomains(selCatId);
        if (createModalType === 'track') fetchTracks(selDomainId);
        if (createModalType === 'course') fetchCourses(selTrackId);
        if (createModalType === 'module') fetchModules(selCourseId);
        if (createModalType === 'submodule') fetchSubModules(selModuleId);
        if (createModalType === 'video') fetchVideos(selSubModuleId);
        if (createModalType === 'assignment') fetchAssignments(selModuleId);
      } else {
        showToast(data.error || 'Failed to create item.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Connection error during creation.', 'error');
    }
  };

  // Guard routing
  useEffect(() => {
    if (!loading) {
      if (token && user && user.role !== 'admin') {
        navigate('/dashboard');
      }
    }
  }, [token, user, loading, navigate]);

  // Fetch registrations
  const fetchRegistrations = useCallback(async () => {
    try {
      const res = await fetch(apiConfig.getAllRegistrations, {
        headers: getHeaders(token),
      });
      const data = await res.json();
      if (res.ok || data.success) {
        const list = data.registrations || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []));
        setRegistrations(list);
      } else {
        setDataError(data.error || 'Failed to fetch registrations.');
      }
    } catch (err) {
      console.error(err);
      setDataError('Cannot connect to registrations endpoint.');
    }
  }, [token]);

  // Fetch users
  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch(apiConfig.getAllUsers, {
        headers: getHeaders(token),
      });
      const data = await res.json();
      if (res.ok || data.success) {
        setUsers(data.users || []);
      } else {
        setDataError(data.error || 'Failed to fetch users.');
      }
    } catch (err) {
      console.error(err);
      setDataError('Cannot connect to users endpoint.');
    }
  }, [token]);

  // Fetch events
  const fetchEvents = useCallback(async () => {
    try {
      const res = await fetch(apiConfig.getAvailableEvents, {
        headers: getHeaders(token),
      });
      const data = await res.json();
      if (res.ok || data.success) {
        const list = data.events || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []));
        setEvents(list);
      } else {
        setDataError(data.error || 'Failed to fetch events.');
      }
    } catch (err) {
      console.error(err);
      setDataError('Cannot connect to events endpoint.');
    }
  }, [token]);

  // Load active tab data
  const loadData = useCallback(async () => {
    if (!token) return;
    setDataLoading(true);
    setDataError('');
    if (activeTab === 'registrations') {
      await fetchRegistrations();
    } else if (activeTab === 'users') {
      await fetchUsers();
    } else if (activeTab === 'events') {
      await fetchEvents();
    }
    setDataLoading(false);
  }, [activeTab, token, fetchRegistrations, fetchUsers, fetchEvents]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Provision helper prefill
  const handleProvisionPrefill = (name, email) => {
    setStudentName(name);
    setStudentEmail(email);
    setCreateResult(null);
    setShowCreateModal(true);
  };

  // Create User submit
  const handleCreateStudent = async () => {
    if (!studentName || !studentEmail) return;
    setIsCreating(true);
    setCreateResult(null);
    try {
      const res = await fetch(apiConfig.createUser, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify({ name: studentName, email: studentEmail }),
      });
      const data = await res.json();
      setIsCreating(false);

      if (res.ok || data.success) {
        setCreateResult({
          name: studentName,
          email: studentEmail,
          status: 'success',
        });
        showToast('Account successfully provisioned. Credentials emailed.');
        setStudentName('');
        setStudentEmail('');
        if (activeTab === 'users') fetchUsers();
      } else {
        showToast(data.error || data.message || 'Creation failed.', 'error');
      }
    } catch (err) {
      console.error(err);
      setIsCreating(false);
      showToast('Server error during user creation.', 'error');
    }
  };

  // Delete/dismiss registration card locally
  const dismissRegistration = (id) => {
    setRegistrations(prev => prev.filter(r => r._id !== id));
    showToast('Registration dismissed from view.');
  };

  // Filter deletion matches locally for registrations
  const handleDeleteByName = () => {
    const term = deleteByName.trim().toLowerCase();
    if (!term) return;
    const matched = registrations.filter(r => (r.studentName || r.name)?.toLowerCase() === term);
    if (!matched.length) {
      showToast(`No matches found for "${deleteByName}"`, 'error');
      return;
    }
    matched.forEach(m => dismissRegistration(m._id));
    setDeleteByName('');
    showToast(`Removed ${matched.length} card(s) matching "${deleteByName}".`);
  };

  const handleDeleteByEmail = () => {
    const term = deleteByEmail.trim().toLowerCase();
    if (!term) return;
    const matched = registrations.filter(r => r.email?.toLowerCase() === term);
    if (!matched.length) {
      showToast(`No matches found for "${deleteByEmail}"`, 'error');
      return;
    }
    matched.forEach(m => dismissRegistration(m._id));
    setDeleteByEmail('');
    showToast(`Removed card with email "${deleteByEmail}".`);
  };

  const handleWipeDatabase = () => {
    if (!window.confirm('⚠ Are you sure you want to clear this view list?')) return;
    if (activeTab === 'registrations') setRegistrations([]);
    else if (activeTab === 'users') setUsers([]);
    showToast('Dashboard list cleared.', 'info');
  };

  // Open Event Modal (Create)
  const openCreateEventModal = () => {
    setEditingEvent(null);
    setEventTitle('');
    setEventDesc('');
    setEventDate('');
    setEventLocation('');
    setShowEventModal(true);
  };

  // Open Event Modal (Edit)
  const openEditEventModal = (event) => {
    setEditingEvent(event);
    setEventTitle(event.title || event.name || '');
    setEventDesc(event.description || '');
    setEventDate(event.date || '');
    setEventLocation(event.location || '');
    setShowEventModal(true);
  };

  // Save Event (Create/Update)
  const handleSaveEvent = async () => {
    if (!eventTitle || !eventDesc || !eventDate || !eventLocation) {
      showToast('Please fill all fields', 'error');
      return;
    }
    setIsSavingEvent(true);
    const body = {
      title: eventTitle,
      description: eventDesc,
      date: eventDate,
      location: eventLocation,
    };
    try {
      let url = apiConfig.adminCreateEvent;
      let method = 'POST';
      if (editingEvent) {
        url = apiConfig.adminUpdateEvent(editingEvent._id || editingEvent.id);
        method = 'PUT';
      }
      
      const res = await fetch(url, {
        method,
        headers: getHeaders(token),
        body: JSON.stringify(body),
      });
      const data = await res.json();
      setIsSavingEvent(false);

      if (res.ok || data.success) {
        showToast(editingEvent ? 'Event updated successfully.' : 'Event created successfully.');
        setShowEventModal(false);
        fetchEvents();
      } else {
        showToast(data.error || data.message || 'Failed to save event.', 'error');
      }
    } catch (err) {
      console.error(err);
      setIsSavingEvent(false);
      showToast('Server error while saving event.', 'error');
    }
  };

  // Delete Event
  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      const res = await fetch(apiConfig.adminDeleteEvent(eventId), {
        method: 'DELETE',
        headers: getHeaders(token),
      });
      const data = await res.json();
      if (res.ok || data.success) {
        showToast('Event deleted successfully.');
        fetchEvents();
      } else {
        showToast(data.error || data.message || 'Failed to delete event.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Server error while deleting event.', 'error');
    }
  };

  const isAdminLoggedIn = token && user && user.role === 'admin';

  if (loading) {
    return (
      <div className="adm-page">
        <div className="adm-loading-screen">
          <div className="adm-spinner" />
          <p>Authenticating Admin…</p>
        </div>
      </div>
    );
  }

  const handleAdminLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    const cleanEmail = adminEmail.toLowerCase().trim();
    if (cleanEmail !== 'admin@lms.com') {
      setLoginError('Access denied. Only admin accounts are permitted.');
      setLoginLoading(false);
      return;
    }

    const res = await login(adminEmail, adminPassword);
    setLoginLoading(false);
    if (!res.success) {
      setLoginError(res.message);
    } else {
      showToast('Logged in successfully!');
    }
  };

  if (!isAdminLoggedIn) {
    return (
      <div className="login-page section">
        <div className="container login-container">
          <div className="auth-card">
            <div className="auth-header">
              <span style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🔐</span>
              <h2>Admin Portal</h2>
              <p>Log in to access LMS management console.</p>
            </div>

            <form onSubmit={handleAdminLoginSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="adminEmail">Admin Email Address</label>
                <input
                  type="email"
                  id="adminEmail"
                  placeholder="admin@lms.com"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  required
                  disabled={loginLoading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="adminPassword">Password</label>
                <input
                  type="password"
                  id="adminPassword"
                  placeholder="••••••••"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  required
                  disabled={loginLoading}
                />
              </div>

              {loginError && (
                <p className="auth-error-message" style={{ color: '#e74c3c', textAlign: 'center', margin: 0, fontSize: '0.85rem' }}>
                  {loginError}
                </p>
              )}

              <button type="submit" className="btn btn-primary auth-btn" disabled={loginLoading}>
                {loginLoading ? 'Authenticating...' : 'Login to Console'}
              </button>
            </form>

            <div style={{ marginTop: '0.5rem', padding: '12px 16px', backgroundColor: '#fdf2f8', border: '1px solid #fbcfe8', borderRadius: '8px', fontSize: '0.85rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontWeight: 'bold', color: '#be185d', display: 'flex', alignItems: 'center', gap: '4px' }}>
                🔑 Admin Credentials
              </span>
              <div style={{ color: '#9d174d', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span><strong>Admin:</strong> admin@lms.com / adminpassword123</span>
                <button 
                  type="button" 
                  onClick={() => { setAdminEmail('admin@lms.com'); setAdminPassword('adminpassword123'); }}
                  style={{ padding: '4px 8px', fontSize: '0.75rem', cursor: 'pointer', background: '#fff', border: '1px solid #fbcfe8', borderRadius: 'Reg4px', color: '#be185d', fontWeight: 'bold' }}
                >
                  Autofill
                </button>
              </div>
            </div>

            <div className="auth-footer" style={{ borderTop: '1px solid #eee', paddingTop: '1.5rem', marginTop: '0.5rem' }}>
              <p>
                Not an admin?{' '}
                <Link to="/login" className="auth-link">Student Login</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="adm-page">
      {toast && <div className={`adm-toast adm-toast-${toast.type}`}>{toast.msg}</div>}

      <div className="adm-layout">
        {/* ── Sidebar ── */}
        <aside className="adm-sidebar">
          <h2 className="adm-sidebar-title">Management console</h2>

          <button 
            className={`adm-btn ${activeTab === 'registrations' ? 'adm-btn-dark' : 'adm-btn-outline-dark'}`}
            onClick={() => setActiveTab('registrations')}
          >
            Registrations
          </button>
          
          <button 
            className={`adm-btn ${activeTab === 'users' ? 'adm-btn-dark' : 'adm-btn-outline-dark'}`}
            onClick={() => setActiveTab('users')}
          >
            Users Directory
          </button>

          <button 
            className={`adm-btn ${activeTab === 'events' ? 'adm-btn-dark' : 'adm-btn-outline-dark'}`}
            onClick={() => setActiveTab('events')}
          >
            Manage Events
          </button>

          <button 
            className={`adm-btn ${activeTab === 'hierarchy' ? 'adm-btn-dark' : 'adm-btn-outline-dark'}`}
            onClick={() => setActiveTab('hierarchy')}
          >
            Course Hierarchy
          </button>

          <button 
            className={`adm-btn ${activeTab === 'content' ? 'adm-btn-dark' : 'adm-btn-outline-dark'}`}
            onClick={() => setActiveTab('content')}
          >
            Course Content
          </button>

          <button 
            className={`adm-btn ${activeTab === 'enrollments' ? 'adm-btn-dark' : 'adm-btn-outline-dark'}`}
            onClick={() => setActiveTab('enrollments')}
          >
            Enrolled Students
          </button>

          <div style={{ margin: '12px 0', borderTop: '1px solid var(--border-gray)' }}></div>

          <button className="adm-btn adm-btn-outline-dark" onClick={() => { setShowCreateModal(true); setCreateResult(null); }}>
            + Create Account
          </button>

          {activeTab === 'events' && (
            <button className="adm-btn adm-btn-dark" onClick={openCreateEventModal}>
              + Create Event
            </button>
          )}
          {(activeTab === 'registrations' || activeTab === 'users') && (
            <button className="adm-btn adm-btn-outline-red" onClick={handleWipeDatabase}>
              Clear View List
            </button>
          )}

          <div className="adm-sidebar-spacer" />

          <button className="adm-btn adm-btn-outline-dark" onClick={() => navigate('/dashboard')}>
            Go to Student Dashboard →
          </button>
        </aside>

        {/* ── Main content area ── */}
        <main className="adm-main">
          <div className="adm-main-header">
            <h1>LMS Administration Hub</h1>
            <p>
              {activeTab === 'registrations' && 'Manage event registrations and provision verified student accounts.'}
              {activeTab === 'users' && 'Browse, query, and monitor all registered accounts in the database.'}
              {activeTab === 'events' && 'Add, modify, and manage scheduled learning seminars and tech events.'}
              {activeTab === 'hierarchy' && 'Construct and manage Departments, Categories, Domains, and Tracks.'}
              {activeTab === 'content' && 'Upload and monitor syllabus content, courses, video lessons, and assignments.'}
              {activeTab === 'enrollments' && 'Browse, query, and monitor active student learning paths and completions.'}
            </p>
          </div>

          {/* Registrations filter bar */}
          {activeTab === 'registrations' && (
            <div className="adm-filter-panel">
              <div className="adm-filter-group">
                <label>Target Delete By Name</label>
                <input
                  type="text"
                  placeholder="Enter registration name..."
                  value={deleteByName}
                  onChange={(e) => setDeleteByName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleDeleteByName()}
                />
                <button className="adm-remove-btn" onClick={handleDeleteByName}>Delete Match</button>
              </div>

              <div className="adm-filter-group">
                <label>Target Delete By Email</label>
                <input
                  type="text"
                  placeholder="Enter user email..."
                  value={deleteByEmail}
                  onChange={(e) => setDeleteByEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleDeleteByEmail()}
                />
                <button className="adm-remove-btn" onClick={handleDeleteByEmail}>Delete Match</button>
              </div>
            </div>
          )}

          {/* Grid Views */}
          {dataLoading && (activeTab === 'registrations' || activeTab === 'users' || activeTab === 'events') ? (
            <div className="adm-state-box">
              <div className="adm-spinner" />
              <p>Loading database components...</p>
            </div>
          ) : dataError && (activeTab === 'registrations' || activeTab === 'users' || activeTab === 'events') ? (
            <div className="adm-state-box adm-state-error">
              <p>⚠️ {dataError}</p>
              <button className="adm-btn adm-btn-outline-dark" style={{ width: 'auto' }} onClick={loadData}>Retry Connection</button>
            </div>
          ) : (
            <>
              {/* Event Management View */}
              {activeTab === 'events' && (
                <div>
                  {events.length === 0 ? (
                    <div className="adm-state-box">
                      <p style={{ fontSize: '3rem' }}>📅</p>
                      <h3>No events found</h3>
                      <p>Create an event to display it to users.</p>
                    </div>
                  ) : (
                    <div className="adm-card-grid">
                      {events.map((evt) => (
                        <div className="adm-card" key={evt._id || evt.id}>
                          <div className="adm-card-top">
                            <span className="adm-db-id">EVENT ID: {shortId(evt._id || evt.id)}</span>
                          </div>
                          <div className="adm-card-body">
                            <div className="adm-field">
                              <span className="adm-label">TITLE:</span>
                              <span className="adm-value">{evt.title || evt.name}</span>
                            </div>
                            <div className="adm-field">
                              <span className="adm-label">DATE:</span>
                              <span className="adm-value">{evt.date}</span>
                            </div>
                            <div className="adm-field">
                              <span className="adm-label">LOCATION:</span>
                              <span className="adm-value">{evt.location}</span>
                            </div>
                            <div className="adm-field">
                              <span className="adm-label">DESCRIPTION:</span>
                              <span className="adm-value" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                {evt.description || 'No description provided.'}
                              </span>
                            </div>
                            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                              <button 
                                className="adm-btn adm-btn-outline-dark" 
                                style={{ padding: '6px', fontSize: '0.7rem' }}
                                onClick={() => openEditEventModal(evt)}
                              >
                                Edit
                              </button>
                              <button 
                                className="adm-btn adm-btn-outline-red" 
                                style={{ padding: '6px', fontSize: '0.7rem' }}
                                onClick={() => handleDeleteEvent(evt._id || evt.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Registrations View */}
              {activeTab === 'registrations' && (
                <div>
                  {registrations.length === 0 ? (
                    <div className="adm-state-box">
                      <p style={{ fontSize: '3rem' }}>📁</p>
                      <h3>No registrations found</h3>
                      <p>No new student event registrations are pending.</p>
                    </div>
                  ) : (
                    <div className="adm-card-grid">
                      {registrations.map((r) => (
                        <RegistrationCard
                          key={r._id}
                          reg={r}
                          onProvision={handleProvisionPrefill}
                          onDelete={dismissRegistration}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Users View */}
              {activeTab === 'users' && (
                <div>
                  {users.length === 0 ? (
                    <div className="adm-state-box">
                      <p style={{ fontSize: '3rem' }}>👥</p>
                      <h3>No users found</h3>
                      <p>No student or admin accounts created yet.</p>
                    </div>
                  ) : (
                    <div className="adm-card-grid">
                      {users.map((u) => (
                        <UserCard key={u._id} user={u} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Course Hierarchy View */}
              {activeTab === 'hierarchy' && (
                <div className="adm-hierarchy-manager">
                  <h3>Manage Course Hierarchy</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginTop: '20px' }}>
                    
                    {/* Departments Column */}
                    <div className="adm-hierarchy-col" style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
                      <div className="adm-col-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <h4 style={{ margin: 0 }}>Departments</h4>
                        <button className="adm-btn adm-btn-dark" style={{ padding: '4px 8px', fontSize: '0.75rem', width: 'auto' }} onClick={() => setCreateModalType('department')}>+ Add</button>
                      </div>
                      <div className="adm-col-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {departments.map(d => (
                          <div key={d._id} className={`adm-col-item ${selDeptId === d._id ? 'active' : ''}`} style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', background: selDeptId === d._id ? '#f1f5f9' : '#fff' }} onClick={() => setSelDeptId(d._id)}>
                            <div style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{d.name}</div>
                            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{d.description || 'No description'}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Categories Column */}
                    <div className="adm-hierarchy-col" style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
                      <div className="adm-col-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <h4 style={{ margin: 0 }}>Categories</h4>
                        <button className="adm-btn adm-btn-dark" style={{ padding: '4px 8px', fontSize: '0.75rem', width: 'auto' }} disabled={!selDeptId} onClick={() => setCreateModalType('category')}>+ Add</button>
                      </div>
                      <div className="adm-col-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {!selDeptId ? <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Select a department first</p> : categories.map(c => (
                          <div key={c._id} className={`adm-col-item ${selCatId === c._id ? 'active' : ''}`} style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', background: selCatId === c._id ? '#f1f5f9' : '#fff' }} onClick={() => setSelCatId(c._id)}>
                            <div style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{c.name}</div>
                            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{c.description || 'No description'}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Domains Column */}
                    <div className="adm-hierarchy-col" style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
                      <div className="adm-col-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <h4 style={{ margin: 0 }}>Domains</h4>
                        <button className="adm-btn adm-btn-dark" style={{ padding: '4px 8px', fontSize: '0.75rem', width: 'auto' }} disabled={!selCatId} onClick={() => setCreateModalType('domain')}>+ Add</button>
                      </div>
                      <div className="adm-col-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {!selCatId ? <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Select a category first</p> : domains.map(d => (
                          <div key={d._id} className={`adm-col-item ${selDomainId === d._id ? 'active' : ''}`} style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', background: selDomainId === d._id ? '#f1f5f9' : '#fff' }} onClick={() => setSelDomainId(d._id)}>
                            <div style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{d.name}</div>
                            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{d.description || 'No description'}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Tracks Column */}
                    <div className="adm-hierarchy-col" style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
                      <div className="adm-col-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <h4 style={{ margin: 0 }}>Tracks</h4>
                        <button className="adm-btn adm-btn-dark" style={{ padding: '4px 8px', fontSize: '0.75rem', width: 'auto' }} disabled={!selDomainId} onClick={() => setCreateModalType('track')}>+ Add</button>
                      </div>
                      <div className="adm-col-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {!selDomainId ? <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Select a domain first</p> : tracks.map(t => (
                          <div key={t._id} className={`adm-col-item ${selTrackId === t._id ? 'active' : ''}`} style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', background: selTrackId === t._id ? '#f1f5f9' : '#fff' }} onClick={() => setSelTrackId(t._id)}>
                            <div style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{t.name}</div>
                            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{t.description || 'No description'}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* Course Content View */}
              {activeTab === 'content' && (
                <div className="adm-content-manager">
                  <h3>Manage Course Syllabus Content</h3>
                  
                  {/* Selector Ribbon */}
                  <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', margin: '16px 0' }}>
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#64748b' }}>Department</label>
                      <select value={selDeptId} onChange={(e) => setSelDeptId(e.target.value)} style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px', marginTop: '4px', background: '#fff' }}>
                        <option value="">-- Select Department --</option>
                        {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                      </select>
                    </div>
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#64748b' }}>Category</label>
                      <select value={selCatId} onChange={(e) => setSelCatId(e.target.value)} disabled={!selDeptId} style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px', marginTop: '4px', background: '#fff' }}>
                        <option value="">-- Select Category --</option>
                        {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                      </select>
                    </div>
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#64748b' }}>Domain</label>
                      <select value={selDomainId} onChange={(e) => setSelDomainId(e.target.value)} disabled={!selCatId} style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px', marginTop: '4px', background: '#fff' }}>
                        <option value="">-- Select Domain --</option>
                        {domains.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                      </select>
                    </div>
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#64748b' }}>Track</label>
                      <select value={selTrackId} onChange={(e) => setSelTrackId(e.target.value)} disabled={!selDomainId} style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px', marginTop: '4px', background: '#fff' }}>
                        <option value="">-- Select Track --</option>
                        {tracks.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                      </select>
                    </div>
                  </div>

                  {!selTrackId ? (
                    <p style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Select a track from the ribbon above to manage its courses.</p>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '30px', marginTop: '20px' }}>
                      {/* Courses List */}
                      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                          <h4 style={{ margin: 0 }}>Courses in Track</h4>
                          <button className="adm-btn adm-btn-dark" style={{ padding: '4px 8px', fontSize: '0.75rem', width: 'auto' }} onClick={() => setCreateModalType('course')}>+ Add Course</button>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {courses.map(c => (
                            <div
                              key={c._id}
                              onClick={() => setSelCourseId(c._id)}
                              style={{
                                padding: '12px',
                                border: '1px solid #cbd5e1',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                background: selCourseId === c._id ? '#f1f5f9' : '#fff',
                                borderColor: selCourseId === c._id ? '#64748b' : '#cbd5e1'
                              }}
                            >
                              <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{c.name}</div>
                              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{c.instructor} | {c.duration}</div>
                            </div>
                          ))}
                          {courses.length === 0 && <p style={{ fontSize: '0.85rem', color: '#64748b' }}>No courses in this track.</p>}
                        </div>
                      </div>

                      {/* Syllabus Navigator */}
                      <div>
                        {!selCourseId ? (
                          <p style={{ padding: '40px', color: '#64748b', textAlign: 'center' }}>Select a course to view and manage its syllabus roadmap.</p>
                        ) : (
                          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
                              <h4 style={{ margin: 0 }}>Syllabus Manager</h4>
                              <button className="adm-btn adm-btn-dark" style={{ padding: '4px 8px', fontSize: '0.75rem', width: 'auto' }} onClick={() => setCreateModalType('module')}>+ Add Module</button>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                              {modules.map(mod => (
                                <div key={mod._id} style={{ border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
                                  <div style={{ background: '#f8fafc', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>
                                      M{mod.order}: {mod.name}
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                      <button className="adm-btn adm-btn-outline-dark" style={{ padding: '4px 8px', fontSize: '0.7rem', width: 'auto' }} onClick={() => { setSelModuleId(mod._id); setCreateModalType('submodule'); }}>+ SubModule</button>
                                      <button className="adm-btn adm-btn-outline-dark" style={{ padding: '4px 8px', fontSize: '0.7rem', width: 'auto' }} onClick={() => { setSelModuleId(mod._id); setCreateModalType('assignment'); }}>+ Assignment</button>
                                    </div>
                                  </div>
                                  
                                  <div style={{ padding: '12px 16px', background: '#fff', borderTop: '1px solid #e2e8f0' }}>
                                    {/* Render submodules & assignments */}
                                    <div style={{ marginBottom: '12px' }}>
                                      <h5 style={{ margin: '0 0 6px 0', fontSize: '0.8rem', textTransform: 'uppercase', color: '#64748b' }}>Lessons & Submodules</h5>
                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        {selModuleId === mod._id && subModules.length > 0 ? subModules.map(sm => (
                                          <div key={sm._id} style={{ padding: '8px 12px', border: '1px solid #f1f5f9', borderRadius: '4px', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.85rem' }}>{sm.name} (Order: {sm.order})</span>
                                            <button className="adm-btn adm-btn-outline-dark" style={{ padding: '3px 6px', fontSize: '0.7rem', width: 'auto' }} onClick={() => { setSelModuleId(mod._id); setSelSubModuleId(sm._id); setCreateModalType('video'); }}>+ Video</button>
                                          </div>
                                        )) : (
                                          <button
                                            className="adm-btn adm-btn-outline-dark"
                                            style={{ alignSelf: 'flex-start', padding: '4px 8px', fontSize: '0.75rem', width: 'auto' }}
                                            onClick={() => setSelModuleId(mod._id)}
                                          >
                                            Load Lessons & Assignments
                                          </button>
                                        )}
                                        {selModuleId === mod._id && subModules.length === 0 && <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0 }}>No submodules found.</p>}
                                      </div>
                                    </div>

                                    {/* Show assignments if this module is selected */}
                                    {selModuleId === mod._id && assignments.length > 0 && (
                                      <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed #e2e8f0' }}>
                                        <h5 style={{ margin: '0 0 6px 0', fontSize: '0.8rem', textTransform: 'uppercase', color: '#64748b' }}>Module Assignments</h5>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                          {assignments.map(asg => (
                                            <div key={asg._id} style={{ padding: '8px 12px', border: '1px solid #fdf2f8', borderRadius: '4px', background: '#fdf2f8', fontSize: '0.85rem' }}>
                                              <strong>{asg.title}</strong> (Max Marks: {asg.maxMarks})
                                              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{asg.description}</div>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                    
                                    {/* Selected submodule videos */}
                                    {selModuleId === mod._id && selSubModuleId && videos.length > 0 && (
                                      <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed #e2e8f0' }}>
                                        <h5 style={{ margin: '0 0 6px 0', fontSize: '0.8rem', textTransform: 'uppercase', color: '#64748b' }}>Videos in Submodule</h5>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                          {videos.map(v => (
                                            <div key={v._id} style={{ padding: '8px 12px', border: '1px solid #eff6ff', borderRadius: '4px', background: '#eff6ff', fontSize: '0.85rem' }}>
                                              🎥 <strong>{v.title}</strong> ({v.duration} mins) - <span style={{ color: '#3b82f6', textDecoration: 'underline' }}>{v.videoUrl}</span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ))}
                              {modules.length === 0 && <p style={{ textAlign: 'center', color: '#64748b' }}>No modules created yet.</p>}
                            </div>
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                </div>
              )}

              {/* Enrollments View */}
              {activeTab === 'enrollments' && (
                <div className="adm-enrollments-manager">
                  <h3>Course Enrollments Monitor</h3>
                  
                  {/* Course Selector */}
                  <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', margin: '16px 0' }}>
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#64748b' }}>Department</label>
                      <select value={selDeptId} onChange={(e) => setSelDeptId(e.target.value)} style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px', marginTop: '4px', background: '#fff' }}>
                        <option value="">-- Select Department --</option>
                        {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                      </select>
                    </div>
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#64748b' }}>Category</label>
                      <select value={selCatId} onChange={(e) => setSelCatId(e.target.value)} disabled={!selDeptId} style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px', marginTop: '4px', background: '#fff' }}>
                        <option value="">-- Select Category --</option>
                        {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                      </select>
                    </div>
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#64748b' }}>Domain</label>
                      <select value={selDomainId} onChange={(e) => setSelDomainId(e.target.value)} disabled={!selCatId} style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px', marginTop: '4px', background: '#fff' }}>
                        <option value="">-- Select Domain --</option>
                        {domains.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                      </select>
                    </div>
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#64748b' }}>Track</label>
                      <select value={selTrackId} onChange={(e) => setSelTrackId(e.target.value)} disabled={!selDomainId} style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px', marginTop: '4px', background: '#fff' }}>
                        <option value="">-- Select Track --</option>
                        {tracks.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                      </select>
                    </div>
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#64748b' }}>Course</label>
                      <select value={selCourseId} onChange={(e) => setSelCourseId(e.target.value)} disabled={!selTrackId} style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px', marginTop: '4px', background: '#fff' }}>
                        <option value="">-- Select Course --</option>
                        {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                      </select>
                    </div>
                  </div>

                  {!selCourseId ? (
                    <p style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Select a course to view all enrolled students.</p>
                  ) : (
                    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '20px', marginTop: '20px' }}>
                      <h4 style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>Enrolled Students List</h4>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {enrolledStudents.map(enroll => {
                          const student = enroll.userId || {};
                          const progress = enroll.progressPercentage || enroll.progress || 0;
                          return (
                            <div key={enroll._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: '#f8fafc' }}>
                              <div>
                                <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>{student.name || 'Student Name'}</div>
                                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{student.email || 'student@example.com'}</div>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ textAlign: 'right' }}>
                                  <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#64748b' }}>Progress</div>
                                  <div style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary-purple)' }}>{progress}%</div>
                                </div>
                                {enroll.completed && <span style={{ background: '#d1fae5', color: '#065f46', fontSize: '0.75rem', padding: '3px 8px', borderRadius: '4px', fontWeight: 'bold' }}>COMPLETED</span>}
                              </div>
                            </div>
                          );
                        })}
                        {enrolledStudents.length === 0 && <p style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>No students enrolled in this course yet.</p>}
                      </div>
                    </div>
                  )}

                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Create User Modal */}
      <Modal isOpen={showCreateModal} title="+ Provision Student Account" onClose={() => setShowCreateModal(false)}>
        <div className="adm-modal-form">
          <div className="adm-modal-field">
            <label>Student Full Name</label>
            <input
              type="text"
              placeholder="e.g. Jane Doe"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              disabled={isCreating}
            />
          </div>
          <div className="adm-modal-field">
            <label>Student Email Address</label>
            <input
              type="email"
              placeholder="e.g. jane@example.com"
              value={studentEmail}
              onChange={(e) => setStudentEmail(e.target.value)}
              disabled={isCreating}
            />
          </div>
          <button
            className="adm-btn adm-btn-dark adm-modal-submit"
            onClick={handleCreateStudent}
            disabled={isCreating || !studentName || !studentEmail}
          >
            {isCreating ? '⏳ Creating…' : 'Create Account'}
          </button>
        </div>

        {createResult && (
          <div className="adm-success-box">
            <h4>✔ Account Successfully Created</h4>
            <div className="adm-success-details">
              <div><strong>Name:</strong> {createResult.name}</div>
              <div><strong>Email:</strong> {createResult.email}</div>
            </div>
            <p className="adm-notice" style={{ fontSize: '0.8rem', color: '#155724' }}>
              The student has been emailed their credentials and verification link.
            </p>
          </div>
        )}
      </Modal>

      {/* Create/Edit Event Modal */}
      <Modal 
        isOpen={showEventModal} 
        title={editingEvent ? '✎ Edit Event Details' : '+ Create New Event'} 
        onClose={() => setShowEventModal(false)}
      >
        <div className="adm-modal-form">
          <div className="adm-modal-field">
            <label>Event Title</label>
            <input
              type="text"
              placeholder="e.g. JavaScript Bootcamp"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              disabled={isSavingEvent}
            />
          </div>
          <div className="adm-modal-field">
            <label>Date</label>
            <input
              type="text"
              placeholder="e.g. 2026-10-10"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              disabled={isSavingEvent}
            />
          </div>
          <div className="adm-modal-field">
            <label>Location</label>
            <input
              type="text"
              placeholder="e.g. Online / Main Hall"
              value={eventLocation}
              onChange={(e) => setEventLocation(e.target.value)}
              disabled={isSavingEvent}
            />
          </div>
          <div className="adm-modal-field">
            <label>Description</label>
            <textarea
              style={{
                padding: '11px 14px',
                border: '1px solid var(--border-gray)',
                borderRadius: 'var(--border-radius-md)',
                fontFamily: 'inherit',
                fontSize: '0.9rem',
                minHeight: '80px',
                resize: 'vertical',
                width: '100%'
              }}
              placeholder="Provide a detailed description of the event..."
              value={eventDesc}
              onChange={(e) => setEventDesc(e.target.value)}
              disabled={isSavingEvent}
            />
          </div>
          <button
            className="adm-btn adm-btn-dark adm-modal-submit"
            onClick={handleSaveEvent}
            disabled={isSavingEvent || !eventTitle || !eventDesc || !eventDate || !eventLocation}
          >
            {isSavingEvent ? '⏳ Saving…' : editingEvent ? 'Save Changes' : 'Create Event'}
          </button>
        </div>
      </Modal>

      {/* Create Hierarchy/Content Item Modal */}
      <Modal 
        isOpen={!!createModalType} 
        title={`+ Create ${createModalType ? createModalType.charAt(0).toUpperCase() + createModalType.slice(1) : ''}`} 
        onClose={() => setCreateModalType(null)}
      >
        <form onSubmit={handleCreateElementSubmit} className="adm-modal-form">
          
          {createModalType !== 'video' && createModalType !== 'assignment' && (
            <div className="adm-modal-field">
              <label>Name</label>
              <input
                type="text"
                placeholder={`e.g. ${createModalType === 'course' ? 'Introduction to React' : 'Software Engineering'}`}
                value={hierarchyName}
                onChange={(e) => setHierarchyName(e.target.value)}
                required
              />
            </div>
          )}

          {(createModalType === 'video' || createModalType === 'assignment') && (
            <div className="adm-modal-field">
              <label>Title</label>
              <input
                type="text"
                placeholder={`e.g. ${createModalType === 'video' ? 'Setting up project environment' : 'Midterm Capstone Project'}`}
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                required
              />
            </div>
          )}

          {(createModalType === 'department' || createModalType === 'category' || createModalType === 'domain' || createModalType === 'track' || createModalType === 'course' || createModalType === 'assignment') && (
            <div className="adm-modal-field">
              <label>Description</label>
              <textarea
                style={{
                  padding: '11px 14px',
                  border: '1px solid var(--border-gray)',
                  borderRadius: 'var(--border-radius-md)',
                  fontFamily: 'inherit',
                  fontSize: '0.9rem',
                  minHeight: '80px',
                  resize: 'vertical',
                  width: '100%'
                }}
                placeholder="Detailed description..."
                value={hierarchyDesc}
                onChange={(e) => setHierarchyDesc(e.target.value)}
                required
              />
            </div>
          )}

          {createModalType === 'course' && (
            <>
              <div className="adm-modal-field">
                <label>Duration</label>
                <input
                  type="text"
                  placeholder="e.g. 10 Weeks"
                  value={courseDuration}
                  onChange={(e) => setCourseDuration(e.target.value)}
                  required
                />
              </div>
              <div className="adm-modal-field">
                <label>Instructor</label>
                <input
                  type="text"
                  placeholder="e.g. Sarah Jenkins"
                  value={courseInstructor}
                  onChange={(e) => setCourseInstructor(e.target.value)}
                  required
                />
              </div>
              <div className="adm-modal-field">
                <label>Status</label>
                <select value={courseStatus} onChange={(e) => setCourseStatus(e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid var(--border-gray)', borderRadius: '6px' }}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </>
          )}

          {(createModalType === 'module' || createModalType === 'submodule') && (
            <div className="adm-modal-field">
              <label>Order Index (Numerical)</label>
              <input
                type="number"
                min="1"
                placeholder="e.g. 1"
                value={orderIndex}
                onChange={(e) => setOrderIndex(e.target.value)}
                required
              />
            </div>
          )}

          {createModalType === 'video' && (
            <>
              <div className="adm-modal-field">
                <label>Video URL</label>
                <input
                  type="url"
                  placeholder="e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  required
                />
              </div>
              <div className="adm-modal-field">
                <label>Duration (Minutes)</label>
                <input
                  type="number"
                  min="1"
                  placeholder="e.g. 15"
                  value={videoDuration}
                  onChange={(e) => setVideoDuration(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          {createModalType === 'assignment' && (
            <div className="adm-modal-field">
              <label>Max Marks</label>
              <input
                type="number"
                min="1"
                placeholder="e.g. 100"
                value={assignmentMaxMarks}
                onChange={(e) => setAssignmentMaxMarks(e.target.value)}
                required
              />
            </div>
          )}

          <button type="submit" className="adm-btn adm-btn-dark adm-modal-submit" style={{ marginTop: '16px' }}>
            Create Item
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
