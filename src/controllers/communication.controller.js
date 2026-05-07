const Recruiter = require('../models/recruiter.model');
const Candidate = require('../models/candidate.model');
const Activity = require('../models/activity.model');
const EventLog = require('../models/event.model');
const conversationService = require('../services/conversation.service');
const emailService = require('../services/email.service');
const configService = require('../services/config.service');
const Encryption = require('../utils/encryption');
const logger = require('../utils/logger');

class CommunicationController {
    /**
     * Global Search for candidates and activities
     */
    async globalSearch(req, res) {
        const { q, recruiterId } = req.query;
        if (!q) return res.json({ candidates: [], activities: [] });

        try {
            const regex = new RegExp(q, 'i');
            const filter = {
                $or: [
                    { name: regex },
                    { email: regex },
                    { jobRole: regex }
                ]
            };
            
            if (recruiterId) filter.ownedBy = recruiterId;
            
            const candidates = await Candidate.find(filter).limit(5);

            const activities = await Activity.find({
                $or: [
                    { subject: regex },
                    { action: regex }
                ]
            }).limit(5).populate('candidateId', 'name jobRole');

            res.json({ candidates, activities });
        } catch (error) {
            logger.error(`[CommunicationController] globalSearch error: ${error.message}`);
            res.status(500).json({ error: 'Search failed' });
        }
    }

    /**
     * Update dynamic recruiter profile and credentials
     */
    async updateRecruiterProfile(req, res) {
        try {
            const { name, email, password, smtpPassword } = req.body;
            const recruiterId = req.user.id;
            
            const recruiter = await Recruiter.findById(recruiterId);
            if (!recruiter) {
                return res.status(404).json({ error: 'Recruiter account not found' });
            }

            // Validate credentials if provided
            const effectiveEmail = email || recruiter.email;
            let effectivePass = smtpPassword ? smtpPassword.replace(/\s+/g, '') : password; // Clean spaces from SMTP pass
            
            if (!effectivePass && recruiter.smtpPassword) {
                effectivePass = Encryption.decrypt(recruiter.smtpPassword);
            }

            if (effectiveEmail && effectivePass) {
                const nodemailer = require('nodemailer');
                const transporter = nodemailer.createTransport({
                    host: 'smtp.gmail.com',
                    port: 465,
                    secure: true,
                    auth: { user: effectiveEmail, pass: effectivePass }
                });

                try {
                    await transporter.verify();
                    logger.info(`[CommunicationController] Credentials verified for ${effectiveEmail}`);
                } catch (verifyError) {
                    logger.warn(`[CommunicationController] Credential verification failed for ${effectiveEmail}: ${verifyError.message}`);
                    return res.status(401).json({ 
                        error: 'Email connection failed. If using Gmail, you MUST use a 16-character "App Password". Normal passwords are blocked by Google.' 
                    });
                }
            }

            if (name) recruiter.name = name;
            if (email) recruiter.email = email;
            if (smtpPassword) recruiter.smtpPassword = smtpPassword; // Handled by pre-save hook
            if (password) recruiter.password = password; 
            
            await recruiter.save();

            // Re-initialize InboxService with new credentials
            const inboxService = require('../services/inbox.service');
            inboxService.pollForRecruiter(recruiter).catch(e => logger.warn(`[CommunicationController] Immediate poll failed: ${e.message}`));

            logger.info(`[CommunicationController] Recruiter profile updated: ${recruiter.name} (${recruiter.email})`);
            res.json({ 
                message: 'Profile updated and SMTP verified!',
                recruiter: {
                    id: recruiter._id,
                    name: recruiter.name,
                    email: recruiter.email
                }
            });
        } catch (error) {
            logger.error(`[CommunicationController] Profile update error: ${error.message}`);
            res.status(500).json({ error: error.message || 'Failed to update profile' });
        }
    }
    /**
     * Get inbox summary (conversations with last message)
     */
    async getInbox(req, res) {
        try {
            const inbox = await conversationService.getInbox(req.user.id);
            res.json(inbox);
        } catch (error) {
            logger.error(`[CommunicationController] getInbox error: ${error.message}`);
            res.status(500).json({ error: 'Failed to fetch inbox' });
        }
    }

    /**
     * Get full message thread for a candidate
     */
    async getThread(req, res) {
        const { candidateId } = req.params;
        try {
            const thread = await conversationService.getThread(candidateId, req.user.id);
            await conversationService.markAsRead(candidateId, req.user.id); // Mark as read when opened
            res.json(thread);
        } catch (error) {
            logger.error(`[CommunicationController] getThread error: ${error.message}`);
            res.status(500).json({ error: 'Failed to fetch thread' });
        }
    }

    /**
     * Send a manual reply from recruiter
     */
    async sendReply(req, res) {
        const { candidateId, text } = req.body;
        try {
            const candidate = await Candidate.findById(candidateId);
            if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

            // 1. Send via Email (SMTP)
            await emailService.sendEmail({
                to: candidate.email,
                subject: `Re: Regarding your application`,
                text: text,
                recruiterId: req.user.id
            });

            // 2. Save to DB and emit to UI
            const message = await conversationService.saveMessage({
                candidateId,
                text,
                sender: 'RECRUITER',
                recruiterId: req.user.id,
                channel: 'email'
            });

            res.status(201).json(message);
        } catch (error) {
            logger.error(`[CommunicationController] sendReply error: ${error.message}`);
            res.status(500).json({ error: 'Failed to send reply' });
        }
    }

    /**
     * Get AI suggestion for a reply
     */
    async getAISuggestion(req, res) {
        const { candidateId } = req.params;
        try {
            const suggestion = await conversationService.generateAISuggestion(candidateId, req.user.id);
            res.json({ suggestion });
        } catch (error) {
            logger.error(`[CommunicationController] getAISuggestion error: ${error.message}`);
            res.status(500).json({ error: 'Failed to generate suggestion' });
        }
    }

    /**
     * Get unread notifications
     */
    async getNotifications(req, res) {
        try {
            const notifications = await Activity.find({ 
                isRead: false,
                recruiterId: req.user.id // Assuming Activity model has recruiterId
            })
                .sort({ timestamp: -1 })
                .limit(20)
                .populate('candidateId', 'name email');
            res.json(notifications);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch notifications' });
        }
    }

    /**
     * Mark all notifications as read
     */
    async markNotificationsRead(req, res) {
        try {
            await Activity.updateMany({ 
                isRead: false,
                recruiterId: req.user.id 
            }, { isRead: true });
            res.json({ success: true });
        } catch (error) {
            res.status(500).json({ error: 'Failed to update notifications' });
        }
    }

    /**
     * Get filtered activities for Activity Center
     */
    async getActivityCenter(req, res) {
        const { type, priority, limit = 50, skip = 0 } = req.query;
        logger.info(`[CommunicationController] getActivityCenter filters - Type: ${type}, Priority: ${priority}, Recruiter: ${req.user.id}`);
        const filter = { recruiterId: req.user.id };
        if (type) filter.type = type;
        if (priority) filter.priority = priority;

        try {
            const activities = await Activity.find(filter)
                .sort({ timestamp: -1 })
                .skip(parseInt(skip))
                .limit(parseInt(limit))
                .populate('candidateId', 'name email jobRole');
            
            const total = await Activity.countDocuments(filter);
            
            res.json({ activities, total });
        } catch (error) {
            logger.error(`[CommunicationController] getActivityCenter error: ${error.message}`);
            res.status(500).json({ error: 'Failed to fetch activity center' });
        }
    }

    /**
     * Get dynamic AI Status for AIActivities page
     */
    async getAIStatus(req, res) {
        try {
            const recruiterId = req.user.id;

            // 1. Fetch recent AI activities
            const logs = await EventLog.find({ recruiterId })
                .sort({ timestamp: -1 })
                .limit(20)
                .populate('candidateId', 'name jobRole');

            // 2. Fetch Aggregated Stats
            const totalAutomated = await EventLog.countDocuments({ 
                recruiterId, 
                type: 'FOLLOW_UP_SENT' 
            });

            const responses = await EventLog.find({ 
                recruiterId, 
                type: 'RESPONSE_RECEIVED' 
            });

            const interestedCount = responses.filter(r => r.metadata?.intent === 'interested').length;
            const accuracy = responses.length > 0 
                ? ((interestedCount / responses.length) * 100).toFixed(1) 
                : 100;

            res.json({
                activities: logs.map(l => ({
                    type: l.type === 'FOLLOW_UP_SENT' ? 'Follow-up' : (l.type === 'RESPONSE_RECEIVED' ? 'Classification' : 'Status'),
                    candidate: l.candidateId?.name || 'Unknown',
                    reason: l.metadata?.message || l.metadata?.reason || `System update: ${l.metadata?.intent || 'processed'}`,
                    time: l.timestamp,
                    impact: l.metadata?.intent ? (l.metadata.intent === 'interested' ? 'Interested' : 'Neutral') : 'Sent'
                })),
                stats: {
                    accuracy: `${accuracy}%`,
                    automatedActions: totalAutomated
                }
            });
        } catch (error) {
            logger.error(`[CommunicationController] getAIStatus error: ${error.message}`);
            res.status(500).json({ error: 'Failed to fetch AI status' });
        }
    }
}

module.exports = new CommunicationController();
