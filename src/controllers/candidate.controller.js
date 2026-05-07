const candidateService = require('../services/candidate.service');
const engagementService = require('../services/engagement.service');
const activityService = require('../services/activity.service');
const inboxService = require('../services/inbox.service');
const logger = require('../utils/logger');

class CandidateController {
    async addCandidate(req, res) {
        try {
            const candidate = await candidateService.registerCandidate({
                ...req.body,
                ownedBy: req.user.id
            });
            res.status(201).json(candidate);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async getCandidates(req, res) {
        try {
            const candidates = await candidateService.getPipeline(req.user.id);
            res.json(candidates);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getAnalytics(req, res) {
        try {
            const candidates = await candidateService.getPipeline(req.user.id);
            const stats = {
                total: candidates.length,
                totalCandidates: candidates.length,
                active: candidates.filter(c => ['active', 'interested'].includes(c.status)).length,
                unresponsive: candidates.filter(c => c.status === 'unresponsive').length,
                unresponsiveCount: candidates.filter(c => c.status === 'unresponsive').length,
                warm: candidates.filter(c => c.status === 'warm').length,
                dropped: candidates.filter(c => c.status === 'dropped').length,
                avgEngagementScore: Math.round(candidates.reduce((acc, c) => acc + (c.engagementScore || 0), 0) / (candidates.length || 1)),
                totalFollowups: candidates.reduce((acc, c) => acc + (c.followUpCount || 0), 0),
                totalReplies: candidates.filter(c => c.status === 'interested' || c.status === 'warm').length // Approximation
            };
            res.json(stats);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async updateCandidate(req, res) {
        try {
            const { id } = req.params;
            const updated = await candidateService.updateCandidate(id, req.body, req.user.id);
            res.json(updated);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async addNote(req, res) {
        try {
            const { id } = req.params;
            const { content } = req.body;
            const updated = await candidateService.addNote(id, content, req.user.id, req.user.name);
            res.json(updated);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async updateNote(req, res) {
        try {
            const { id, noteId } = req.params;
            const { content } = req.body;
            logger.info(`[CONTROLLER] updateNote - CandidateID: ${id}, NoteID: ${noteId}, RecruiterID: ${req.user.id}`);
            const updated = await candidateService.updateNote(id, noteId, content, req.user.id);
            res.json(updated);
        } catch (error) {
            logger.error(`[CONTROLLER] updateNote FAILED: ${error.message}`);
            res.status(400).json({ error: error.message });
        }
    }

    async deleteNote(req, res) {
        try {
            const { id, noteId } = req.params;
            logger.info(`[CONTROLLER] deleteNote - CandidateID: ${id}, NoteID: ${noteId}, RecruiterID: ${req.user.id}`);
            const updated = await candidateService.deleteNote(id, noteId, req.user.id);
            res.json(updated);
        } catch (error) {
            logger.error(`[CONTROLLER] deleteNote FAILED: ${error.message}`);
            res.status(400).json({ error: error.message });
        }
    }

    async syncPipeline(req, res) {
        try {
            const result = await engagementService.syncPipeline(req.user.id);
            res.json({ message: 'Pipeline synchronization complete', ...result });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async nudgeCandidate(req, res) {
        try {
            const { id } = req.params;
            const result = await engagementService.nudgeCandidate(id); // nudgeCandidate checks ownership via repo.findById
            res.json(result);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async receiveResponse(req, res) {
        try {
            const { candidateId, reply } = req.body;
            await engagementService.handleResponse(candidateId, reply);
            res.json({ message: 'Response processed successfully' });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async getActivities(req, res) {
        try {
            const activities = await activityService.getRecent(req.user.id, req.query.limit || 20);
            res.json(activities);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async pollInbox(req, res) {
        try {
            const Recruiter = require('../models/recruiter.model');
            const recruiter = await Recruiter.findById(req.user.id);
            await inboxService.pollForRecruiter(recruiter);
            res.json({ message: 'Inbox polling triggered successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async deleteCandidate(req, res) {
        try {
            const { id } = req.params;
            await candidateService.removeCandidate(id, req.user.id);
            res.json({ message: 'Candidate removed successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async bulkDeleteCandidates(req, res) {
        try {
            const { ids } = req.body;
            if (!ids || !Array.isArray(ids)) {
                return res.status(400).json({ error: 'IDs array is required' });
            }
            await candidateService.bulkRemove(ids, req.user.id);
            res.json({ message: 'Candidates removed successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new CandidateController();
