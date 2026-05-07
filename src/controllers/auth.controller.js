const jwt = require('jsonwebtoken');
const Recruiter = require('../models/recruiter.model');
const Company = require('../models/company.model');
const logger = require('../utils/logger');

const JWT_SECRET = process.env.JWT_SECRET || 'ats_secret_key_123';

class AuthController {
    /**
     * Register a new recruiter and optionally a company
     */
    async register(req, res) {
        try {
            const { name, email, password, smtpPassword, companyName } = req.body;
            console.log(`[AUTH-DEBUG] Register attempt for email: "${email}" (Lowercase: "${email?.toLowerCase()}")`);

            // Check if recruiter already exists
            const existing = await Recruiter.findOne({ email: email.toLowerCase() });
            if (existing) {
                return res.status(400).json({ error: 'Recruiter already registered with this email.' });
            }

            // Create or resolve company
            let company = null;
            if (companyName) {
                company = new Company({ name: companyName });
                await company.save();
            }

            const recruiter = new Recruiter({
                name,
                email,
                password,
                smtpPassword: smtpPassword || password,
                companyId: company ? company._id : null
            });

            await recruiter.save();
            
            const token = jwt.sign({ id: recruiter._id }, JWT_SECRET, { expiresIn: '7d' });
            
            logger.info(`[AuthController] New recruiter registered: ${email}`);
            
            res.status(201).json({
                message: 'Registration successful',
                token,
                recruiter: {
                    id: recruiter._id,
                    name: recruiter.name,
                    email: recruiter.email,
                    company: company ? company.name : null
                }
            });
        } catch (error) {
            logger.error(`[AuthController] Registration error: ${error.message}`);
            res.status(500).json({ error: 'Failed to register recruiter' });
        }
    }

    /**
     * Login as a recruiter
     */
    async login(req, res) {
        try {
            const { email, password } = req.body;
            console.log(`[AUTH-DEBUG] Login attempt for email: "${email}" (Lowercase: "${email?.toLowerCase()}")`);

            const recruiter = await Recruiter.findOne({ email: email.toLowerCase() }).populate('companyId');
            if (!recruiter) {
                return res.status(401).json({ error: 'Recruiter not registered. Please register first.' });
            }

            const isMatch = await recruiter.comparePassword(password);
            if (!isMatch) {
                return res.status(401).json({ error: 'Invalid credentials. Please check your password.' });
            }

            const token = jwt.sign({ id: recruiter._id }, JWT_SECRET, { expiresIn: '7d' });

            logger.info(`[AuthController] Recruiter logged in: ${email}`);

            res.json({
                message: 'Login successful',
                token,
                recruiter: {
                    id: recruiter._id,
                    name: recruiter.name,
                    email: recruiter.email,
                    role: recruiter.role,
                    company: recruiter.companyId?.name,
                    settings: recruiter.settings
                }
            });
        } catch (error) {
            logger.error(`[AuthController] Login error: ${error.message}`);
            res.status(500).json({ error: 'Failed to login' });
        }
    }
}

module.exports = new AuthController();
