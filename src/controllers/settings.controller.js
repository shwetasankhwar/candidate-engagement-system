const Recruiter = require('../models/recruiter.model');
const Encryption = require('../utils/encryption');
const logger = require('../utils/logger');
const nodemailer = require('nodemailer');

class SettingsController {
    /**
     * Update Recruiter Profile
     */
    async updateProfile(req, res) {
        try {
            const { name, email, password } = req.body;
            const recruiter = await Recruiter.findById(req.user.id);
            
            if (name) recruiter.name = name;
            if (email) recruiter.email = email;
            if (password) recruiter.password = password; // Model handles hashing

            await recruiter.save();
            res.json({ message: 'Profile updated successfully', recruiter: { name: recruiter.name, email: recruiter.email } });
        } catch (error) {
            logger.error(`[SettingsController] updateProfile error: ${error.message}`);
            res.status(500).json({ error: 'Failed to update profile' });
        }
    }

    /**
     * Update Email Integration (SMTP)
     */
    async updateEmail(req, res) {
        try {
            const { smtpPassword, email } = req.body;
            const recruiter = await Recruiter.findById(req.user.id);
            
            const targetEmail = email || recruiter.email;
            const cleanPass = smtpPassword.replace(/\s+/g, '');

            // Verify connection before saving
            const transporter = nodemailer.createTransport({
                host: 'smtp.gmail.com',
                port: 465,
                secure: true,
                auth: { user: targetEmail, pass: cleanPass }
            });

            try {
                await transporter.verify();
            } catch (err) {
                return res.status(400).json({ error: 'Mail connection failed. Please check your App Password.' });
            }

            recruiter.smtpPassword = cleanPass; // Model handles encryption
            await recruiter.save();
            
            res.json({ message: 'Email connected successfully' });
        } catch (error) {
            logger.error(`[SettingsController] updateEmail error: ${error.message}`);
            res.status(500).json({ error: 'Failed to update email settings' });
        }
    }

    /**
     * Update Engagement Rules
     */
    async updateEngagement(req, res) {
        try {
            const { threshold, maxAttempts, autoDrop } = req.body;
            const recruiter = await Recruiter.findById(req.user.id);
            
            recruiter.settings.engagement = {
                threshold: threshold ?? recruiter.settings.engagement.threshold,
                maxAttempts: maxAttempts ?? recruiter.settings.engagement.maxAttempts,
                autoDrop: autoDrop ?? recruiter.settings.engagement.autoDrop
            };

            await recruiter.save();
            res.json({ message: 'Engagement rules updated', settings: recruiter.settings.engagement });
        } catch (error) {
            res.status(500).json({ error: 'Failed to update engagement rules' });
        }
    }

    /**
     * Update AI Configuration
     */
    async updateAI(req, res) {
        try {
            const { tone, contextWindow } = req.body;
            const recruiter = await Recruiter.findById(req.user.id);
            
            recruiter.settings.ai = {
                tone: tone || recruiter.settings.ai.tone,
                contextWindow: contextWindow || recruiter.settings.ai.contextWindow
            };

            await recruiter.save();
            res.json({ message: 'AI configuration updated', settings: recruiter.settings.ai });
        } catch (error) {
            res.status(500).json({ error: 'Failed to update AI settings' });
        }
    }

    /**
     * Update Notifications
     */
    async updateNotifications(req, res) {
        try {
            const { candidateReplies, dailySummary, followUpAlerts } = req.body;
            const recruiter = await Recruiter.findById(req.user.id);
            
            recruiter.settings.notifications = {
                candidateReplies: candidateReplies ?? recruiter.settings.notifications.candidateReplies,
                dailySummary: dailySummary ?? recruiter.settings.notifications.dailySummary,
                followUpAlerts: followUpAlerts ?? recruiter.settings.notifications.followUpAlerts
            };

            await recruiter.save();
            res.json({ message: 'Notification preferences updated', settings: recruiter.settings.notifications });
        } catch (error) {
            res.status(500).json({ error: 'Failed to update notifications' });
        }
    }
}

module.exports = new SettingsController();
