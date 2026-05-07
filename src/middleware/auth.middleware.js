const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');
const Recruiter = require('../models/recruiter.model');

const authMiddleware = async (req, res, next) => {
    // Skip authentication for OPTIONS requests and specific public routes
    const path = (req.path || req.url || '').toLowerCase();
    const method = req.method;

    if (method === 'OPTIONS') {
        return next();
    }
    
    // Safety bypass for auth routes just in case of fallthrough in index.js
    if (path.includes('/auth') || req.originalUrl?.toLowerCase().includes('/auth')) {
        return next();
    }

    // Whitelist specific public api routes
    const publicRoutes = ['/receive-response', '/poll-inbox'];
    if (publicRoutes.some(route => path.includes(route))) {
        logger.info(`[AuthMiddleware] Bypassing auth for whitelisted public route: ${path}`);
        return next();
    }

    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            logger.warn(`[AuthMiddleware] Denied access to ${path}: No token provided. (Original: ${req.originalUrl})`);
            return res.status(401).json({ error: 'Access denied. No token provided.' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'ats_secret_key_123');
        const recruiter = await Recruiter.findById(decoded.id).populate('companyId');

        if (!recruiter) {
            return res.status(401).json({ error: 'Invalid authentication token.' });
        }

        // Attach recruiter and company to request
        req.user = recruiter;
        req.companyId = recruiter.companyId?._id;

        next();
    } catch (error) {
        logger.warn(`[AuthMiddleware] Authentication failed: ${error.message}`);
        res.status(401).json({ error: 'Authentication failed. Please login again.' });
    }
};

module.exports = authMiddleware;
