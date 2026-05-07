const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settings.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.use(authMiddleware); // All settings require authentication

router.post('/profile', settingsController.updateProfile);
router.post('/email', settingsController.updateEmail);
router.post('/engagement', settingsController.updateEngagement);
router.post('/ai', settingsController.updateAI);
router.post('/notifications', settingsController.updateNotifications);

module.exports = router;
