const candidateRepo = require('../repositories/candidate.repository');
const followupRepo = require('../repositories/followup.repository');
const eventBus = require('../utils/eventBus');
const aiService = require('./ai.service');
const configService = require('./config.service');
const emailService = require('./email.service');
const scoringService = require('./scoring.service');
const conversationService = require('./conversation.service');
const logger = require('../utils/logger');

const Recruiter = require('../models/recruiter.model');
const Message = require('../models/message.model');
const EventLog = require('../models/event.model');

class EngagementService {
    /**
     * Bulk maintenance task for all recruiters
     */
    async runBulkMaintenance() {
        const recruiters = await Recruiter.find({});
        logger.info(`[EngagementService] Starting bulk maintenance for ${recruiters.length} recruiters...`);
        
        for (const recruiter of recruiters) {
            try {
                await this.detectUnresponsiveCandidates(recruiter._id);
                await this.processFollowUps(recruiter._id);
                await this.handleDroppedCandidates(recruiter._id);
            } catch (err) {
                logger.error(`[EngagementService] Maintenance failed for recruiter ${recruiter.email}: ${err.message}`);
            }
        }
    }

    async detectUnresponsiveCandidates(recruiterId = null) {
        const thresholdHours = await configService.get('FOLLOWUP_THRESHOLD_HOURS');
        const thresholdDate = new Date(Date.now() - thresholdHours * 60 * 60 * 1000);
        
        const candidates = await candidateRepo.findAll(recruiterId);
        const unresponsive = candidates.filter(c => 
            ['active', 'warm'].includes(c.status) && 
            (!c.lastResponseTime || c.lastResponseTime < thresholdDate) &&
            (!c.lastContactedTime || c.lastContactedTime < thresholdDate)
        );

        for (const candidate of unresponsive) {
            await candidateRepo.update(candidate._id, { status: 'unresponsive' }, candidate.ownedBy);
            eventBus.publish('candidate.unresponsive', { 
                candidateId: candidate._id, 
                name: candidate.name,
                recruiterId: candidate.ownedBy
            });
        }
    }

    async processFollowUps(recruiterId = null) {
        // Implementation for automated follow-ups based on scoring and schedule
        // Currently manual triggers are used, but this anchors the automated engine
        logger.info(`[EngagementService] Processing follow-ups for recruiter ${recruiterId || 'Global'}`);
    }

    async handleDroppedCandidates(recruiterId = null) {
        // Logic to move candidates to 'dropped' if unresponsive for too long
        logger.info(`[EngagementService] Cleaning up dropped candidates for recruiter ${recruiterId || 'Global'}`);
    }

    async syncPipeline(recruiterId) {
        logger.info(`[EngagementService] Syncing pipeline for ${recruiterId}...`);
        await scoringService.refreshAllScores();
        await this.detectUnresponsiveCandidates(recruiterId);
        return { success: true };
    }

    /**
     * NUDGE: Manually trigger an AI follow-up for a specific candidate.
     */
    async nudgeCandidate(candidateId) {
        const candidate = await candidateRepo.findById(candidateId);
        if (!candidate) throw new Error('Candidate not found');
        if (candidate.isPaused) throw new Error('AI Nudges are paused for this candidate');

        try {
            const attempt = candidate.followUpCount + 1;
            const message = await aiService.generateFollowUpMessage(candidate, attempt);
            
            await emailService.sendEmail({
                to: candidate.email,
                subject: `Following up regarding your application - ${candidate.name}`,
                text: message,
                recruiterId: candidate.ownedBy
            });

            await followupRepo.create({
                candidateId: candidate._id,
                message,
                attemptNumber: attempt
            });

            // Save to Inbox
            await conversationService.saveMessage({
                candidateId: candidate._id,
                text: message,
                sender: 'AI',
                recruiterId: candidate.ownedBy,
                channel: 'email'
            });

            await candidateRepo.update(candidate._id, {
                followUpCount: attempt,
                lastContactedTime: new Date()
            });

            eventBus.publish('followup.sent', { 
                candidateId: candidate._id, 
                name: candidate.name, 
                attempt,
                messageSnippet: message.substring(0, 30),
                type: 'followup.sent',
                recruiterId: candidate.ownedBy
            });

            return { success: true, message: 'Nudge sent successfully' };
        } catch (error) {
            logger.error(`[EngagementService] Nudge failed for ${candidate.name}: ${error.message}`);
            throw error;
        }
    }

    async handleResponse(candidateId, reply, messageId = null) {
        try {
            logger.info(`[EngagementService] Handling response for candidate: ${candidateId}`);
            const candidate = await candidateRepo.findById(candidateId);
            if (!candidate) {
                logger.warn(`[EngagementService] Candidate not found: ${candidateId}`);
                return;
            }

            // Save to Inbox & Deduplicate
            logger.info(`[EngagementService] Saving message to conversation service...`);
            const message = await conversationService.saveMessage({
                candidateId,
                text: reply,
                sender: 'CANDIDATE',
                recruiterId: candidate.ownedBy,
                threadId: messageId
            });

            logger.info(`[EngagementService] Checking for recent events...`);
            const recentEvent = await EventLog.findOne({
                candidateId,
                type: 'RESPONSE_RECEIVED',
                timestamp: { $gt: new Date(Date.now() - 60 * 1000) } // Within last minute
            });
            
            if (recentEvent && messageId && message.threadId === messageId) {
                logger.info(`[EngagementService] Skipping redundant event for candidate ${candidateId}`);
                return;
            }

            logger.info(`[EngagementService] Classifying intent...`);
            const intent = await aiService.classifyIntent(reply);
            const updates = {
                lastResponseTime: new Date(),
                followUpCount: 0
            };

            if (intent === 'interested') updates.status = 'interested';
            else if (intent === 'busy') updates.status = 'warm';
            else if (intent === 'not_interested') updates.status = 'dropped';

            logger.info(`[EngagementService] Updating candidate status to ${updates.status || 'unchanged'}...`);
            const updated = await candidateRepo.update(candidateId, updates, candidate.ownedBy);
            await followupRepo.markResponded(candidateId);

            logger.info(`[EngagementService] Publishing candidate.responded event...`);
            eventBus.publish('candidate.responded', { 
                candidateId, 
                name: candidate.name, 
                intent, 
                status: updated.status,
                type: 'candidate.responded',
                recruiterId: candidate.ownedBy
            });
        } catch (error) {
            logger.error(`[EngagementService] Detailed handleResponse error: ${error.message} \nStack: ${error.stack}`);
            throw error;
        }
    }
}

module.exports = new EngagementService();
