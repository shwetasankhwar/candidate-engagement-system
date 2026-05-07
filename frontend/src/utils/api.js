import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// Request interceptor to attach JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Candidate Management
export const getCandidates = () => api.get('/candidates').then(res => res.data);
export const addCandidate = (data) => api.post('/add-candidate', data).then(res => res.data);
export const updateCandidate = (id, data) => api.patch(`/candidates/${id}`, data).then(res => res.data);
export const deleteCandidate = (id) => api.delete(`/candidates/${id}`).then(res => res.data);
export const bulkDeleteCandidates = (ids) => api.delete('/candidates/bulk', { data: { ids } }).then(res => res.data);
export const getAnalytics = () => api.get('/analytics').then(res => res.data);

// Engagement Actions
export const syncPipeline = () => api.post('/sync').then(res => res.data);
export const nudgeCandidate = (id) => api.post(`/candidates/${id}/nudge`).then(res => res.data);
export const addNote = (id, content) => api.post(`/candidates/${id}/notes`, { content }).then(res => res.data);
export const updateNote = (candidateId, noteId, content) => api.patch(`/candidates/${candidateId}/notes/${noteId}`, { content }).then(res => res.data);
export const deleteNote = (candidateId, noteId) => api.delete(`/candidates/${candidateId}/notes/${noteId}`).then(res => res.data);
export const receiveResponse = (data) => api.post('/receive-response', data).then(res => res.data);
export const pollInbox = () => api.post('/poll-inbox').then(res => res.data);

// Activity Logs
export const getActivities = () => api.get('/activities').then(res => res.data);

// Recruiter Profile & Auth
// Settings API
export const updateProfile = (data) => api.post('/settings/profile', data).then(res => res.data);
export const updateEmailSettings = (data) => api.post('/settings/email', data).then(res => res.data);
export const updateEngagementSettings = (data) => api.post('/settings/engagement', data).then(res => res.data);
export const updateAISettings = (data) => api.post('/settings/ai', data).then(res => res.data);
export const updateNotificationSettings = (data) => api.post('/settings/notifications', data).then(res => res.data);
export const registerRecruiter = (data) => api.post('/auth/register', data).then(res => res.data);
export const loginRecruiter = (data) => api.post('/auth/login', data).then(res => res.data);

// Search & Communication
export const globalSearch = (q) => api.get(`/search?q=${q}`).then(res => res.data);
export const getInbox = () => api.get('/conversations').then(res => res.data);
export const getThread = (candidateId) => api.get(`/conversations/${candidateId}`).then(res => res.data);
export const getAISuggestion = (candidateId) => api.get(`/conversations/${candidateId}/suggest`).then(res => res.data);
export const fetchAIStatus = () => api.get('/ai/status').then(res => res.data);
export const sendReply = (data) => api.post('/conversations/reply', data).then(res => res.data);
export const getNotifications = () => api.get('/notifications').then(res => res.data);
export const markNotificationsRead = () => api.post('/notifications/read-all').then(res => res.data);
export const getActivityCenter = (queryParams) => api.get('/activities/center', { params: queryParams }).then(res => res.data);

// Response interceptor to handle 401s
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthRoute = error.config.url.includes('/auth/');
      if (!isAuthRoute) {
        console.warn('[API] Authentication expired. Session cleared.');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
