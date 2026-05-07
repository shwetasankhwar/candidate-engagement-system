const express = require('express');
const router = express.Router();
const candidateController = require('../controllers/candidate.controller');
const communicationController = require('../controllers/communication.controller');
// Note: Auth protection is applied in index.js via app.use('/api', authMiddleware, apiRoutes);

// Engagement Actions
router.post('/sync', candidateController.syncPipeline);
router.post('/candidates/:id/nudge', candidateController.nudgeCandidate);

// Specific Note Management (Must be BEFORE generic candidate routes)
router.patch('/candidates/:id/notes/:noteId', candidateController.updateNote);
router.delete('/candidates/:id/notes/:noteId', candidateController.deleteNote);
router.post('/candidates/:id/notes', candidateController.addNote);

// Pipeline Management
router.get('/candidates', candidateController.getCandidates);
router.post('/add-candidate', candidateController.addCandidate);
router.delete('/candidates/bulk', candidateController.bulkDeleteCandidates);
router.patch('/candidates/:id', candidateController.updateCandidate);
router.delete('/candidates/:id', candidateController.deleteCandidate);
router.get('/analytics', candidateController.getAnalytics);

router.post('/receive-response', candidateController.receiveResponse);
router.post('/poll-inbox', candidateController.pollInbox);

// Communication & Inbox
router.get('/notifications', communicationController.getNotifications);
router.post('/notifications/read-all', communicationController.markNotificationsRead);
router.get('/conversations', communicationController.getInbox);
router.get('/conversations/:candidateId', communicationController.getThread);
router.get('/ai/status', communicationController.getAIStatus);
router.get('/conversations/:candidateId/suggest', communicationController.getAISuggestion);
router.post('/conversations/reply', communicationController.sendReply);

// Activity Logs
router.get('/activities', candidateController.getActivities);
router.get('/activities/center', communicationController.getActivityCenter);

// Global Search
router.get('/search', communicationController.globalSearch);

// System Settings
router.use('/settings', require('./settings.routes'));

module.exports = router;
