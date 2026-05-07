const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

router.post('/register', authController.register);
router.post('/login', authController.login);

// Catch-all for auth routes to prevent fallthrough to protected /api routes
router.use((req, res) => {
    res.status(404).json({ error: 'Auth endpoint not found' });
});

module.exports = router;
