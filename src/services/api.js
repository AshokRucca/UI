const BASE_URL = 'https://brillon-tasks-1.onrender.com/api/v1';

const apiConfig = {
  // ── Authentication & Admin Routes ──────────────────────────────────────────
  adminLogin: `${BASE_URL}/admin/login`,
  createUser: `${BASE_URL}/admin/create-user`,
  getAllUsers: `${BASE_URL}/admin/users`,
  getAllRegistrations: `${BASE_URL}/admin/registrations`,
  
  // Admin Event Management
  adminCreateEvent: `${BASE_URL}/admin/events`,
  adminUpdateEvent: (id) => `${BASE_URL}/admin/events/${id}`,
  adminDeleteEvent: (id) => `${BASE_URL}/admin/events/${id}`,

  // ── User Routes ────────────────────────────────────────────────────────────
  userLogin: `${BASE_URL}/user/login`,
  changePassword: `${BASE_URL}/user/change-password`,
  verifyEmail: (token) => `${BASE_URL}/user/verify-email/${token}`,
  
  // User Events
  getAvailableEvents: `${BASE_URL}/user/events`,
  registerForEvent: (eventId) => `${BASE_URL}/user/events/register/${eventId}`,
  getMyRegisteredEvents: `${BASE_URL}/user/my-events`,

  // ── Course Hierarchy ───────────────────────────────────────────────────────
  departments: `${BASE_URL}/hierarchy/departments`,
  categories: `${BASE_URL}/hierarchy/categories`,
  domains: `${BASE_URL}/hierarchy/domains`,
  tracks: `${BASE_URL}/hierarchy/tracks`,

  // ── Course Content ─────────────────────────────────────────────────────────
  courses: `${BASE_URL}/content/courses`,
  modules: `${BASE_URL}/content/modules`,
  subModules: `${BASE_URL}/content/sub-modules`,
  videos: `${BASE_URL}/content/videos`,
  assignments: `${BASE_URL}/content/assignments`,
  finalAssignments: `${BASE_URL}/content/final-assignments`,

  // ── Enrollments ────────────────────────────────────────────────────────────
  enrollments: `${BASE_URL}/enrollments`,
  myEnrollments: `${BASE_URL}/enrollments/me`,
  updateProgress: (id) => `${BASE_URL}/enrollments/${id}/progress`,
  cancelEnrollment: (id) => `${BASE_URL}/enrollments/${id}/cancel`,
  courseEnrollments: (courseId) => `${BASE_URL}/enrollments/course/${courseId}`,

  // ── Certificates ───────────────────────────────────────────────────────────
  generateCertificate: `${BASE_URL}/certificates/generate`,
  myCertificates: `${BASE_URL}/certificates/me`,
};

// Helper to construct headers with auth token if available
export const getHeaders = (token = null, isJson = true) => {
  const headers = {};
  if (isJson) {
    headers['Content-Type'] = 'application/json';
  }
  const activeToken = token || localStorage.getItem('token');
  if (activeToken) {
    headers['Authorization'] = `Bearer ${activeToken}`;
  }
  return headers;
};

// ── Authentication Helper API requests ──────────────────────────────────────
export const registerForEvent = async (name, email, eventId) => {
  const res = await fetch(apiConfig.registerForEvent(eventId), {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ name, email }),
  });
  return res.json();
};

export const createUserAccount = async (name, email) => {
  const res = await fetch(apiConfig.createUser, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ name, email }),
  });
  return res.json();
};

export default apiConfig;