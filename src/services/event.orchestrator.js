const eventBus = require('../utils/eventBus');
const eventRepo = require('../repositories/event.repository');
const logger = require('../utils/logger');

/**
 * Global Event Listeners to decouple system actions
 */
class EventOrchestrator {
    init() {
        logger.info('[EventOrchestrator] Initializing global listeners...');

        // Log all candidate status changes to EventLog
        eventBus.subscribe('candidate.unresponsive', async (payload) => {
            await eventRepo.create({
                candidateId: payload.candidateId,
                recruiterId: payload.recruiterId,
                type: 'STATUS_CHANGE',
                metadata: { newStatus: 'unresponsive', reason: 'Threshold reached' }
            });
        });

        eventBus.subscribe('followup.sent', async (payload) => {
            await eventRepo.create({
                candidateId: payload.candidateId,
                recruiterId: payload.recruiterId,
                type: 'FOLLOW_UP_SENT',
                metadata: { attempt: payload.attempt, message: payload.messageSnippet }
            });
        });

        eventBus.subscribe('candidate.responded', async (payload) => {
            await eventRepo.create({
                candidateId: payload.candidateId,
                recruiterId: payload.recruiterId,
                type: 'RESPONSE_RECEIVED',
                metadata: { intent: payload.intent, newStatus: payload.status }
            });
        });


        // Automated outreach for new candidates
        eventBus.subscribe('candidate.registered', async (payload) => {
            const engagementService = require('./engagement.service');
            logger.info(`[EventOrchestrator] Automatic outreach triggered for new candidate: ${payload.candidateId}`);
            try {
                await engagementService.nudgeCandidate(payload.candidateId);
            } catch (err) {
                logger.error(`[EventOrchestrator] Initial outreach failed: ${err.message}`);
            }
        });

        // Add more listeners for scoring, notifications, etc.
    }
}

module.exports = new EventOrchestrator();
