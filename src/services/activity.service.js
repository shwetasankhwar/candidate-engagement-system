const Activity = require('../models/activity.model');
const eventBus = require('../utils/eventBus');
const logger = require('../utils/logger');

class ActivityService {
    constructor() {
        this.setupListeners();
    }

    setupListeners() {
        eventBus.subscribe('candidate.registered', async (payload) => {
            await this.logActivity({
                type: 'candidate_registered',
                subject: payload.name,
                action: 'was added to the pipeline.',
                candidateId: payload.candidateId,
                recruiterId: payload.recruiterId,
                priority: 'LOW'
            });
        });

        eventBus.subscribe('followup.sent', async (payload) => {
            await this.logActivity({
                type: 'followup_sent',
                subject: payload.name,
                action: `received an AI follow-up (Attempt ${payload.attempt}).`,
                candidateId: payload.candidateId,
                recruiterId: payload.recruiterId,
                priority: 'LOW',
                metadata: { attempt: payload.attempt }
            });
        });

        eventBus.subscribe('candidate.responded', async (payload) => {
            await this.logActivity({
                type: 'candidate_responded',
                subject: payload.name,
                action: `responded as "${payload.intent}".`,
                candidateId: payload.candidateId,
                recruiterId: payload.recruiterId,
                priority: 'HIGH',
                metadata: { intent: payload.intent }
            });
        });

        eventBus.subscribe('candidate.unresponsive', async (payload) => {
            await this.logActivity({
                type: 'candidate_unresponsive',
                subject: payload.name,
                action: 'was marked as unresponsive after multiple follow-ups.',
                candidateId: payload.candidateId,
                recruiterId: payload.recruiterId,
                priority: 'HIGH'
            });
        });
    }

    async logActivity(data) {
        try {
            const activity = new Activity(data);
            await activity.save();
            logger.info(`[ActivityService] Logged activity: ${data.type} for ${data.subject} | Recruiter: ${data.recruiterId}`);
            return activity;
        } catch (error) {
            logger.error(`[ActivityService] Error logging activity: ${error.message}`);
        }
    }

    async getRecent(recruiterId, limit = 20) {
        return Activity.find({ recruiterId })
            .sort({ timestamp: -1 })
            .limit(limit)
            .populate('candidateId', 'name email');
    }
}

module.exports = new ActivityService();
