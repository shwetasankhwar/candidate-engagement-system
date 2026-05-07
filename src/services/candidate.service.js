const mongoose = require('mongoose');
const candidateRepo = require('../repositories/candidate.repository');
const eventBus = require('../utils/eventBus');
const logger = require('../utils/logger');

class CandidateService {
    async registerCandidate(data) {
        try {
            // Sanitize inputs
            data.email = data.email?.trim().toLowerCase();
            data.name = data.name?.trim();
            
            logger.info(`[CandidateService] Registering candidate: ${data.email}`);
            
            // Check for soft-deleted version first
            const existing = await candidateRepo.findOne({ 
                email: data.email, 
                deletedAt: { $exists: true } 
            });

            if (existing) {
                logger.info(`[CandidateService] Restoring soft-deleted candidate: ${data.email}`);
                // Restore and update with new data
                const restored = await candidateRepo.update(existing._id, {
                    ...data,
                    $unset: { deletedAt: 1 },
                    status: 'active',
                    engagementScore: 100 // Reset score on re-entry
                }, data.ownedBy, 'RECRUITER');
                
                eventBus.publish('candidate.registered', { 
                    candidateId: restored._id, 
                    name: restored.name,
                    status: restored.status,
                    recruiterId: restored.ownedBy,
                    restored: true
                });
                return restored;
            }

            const candidate = await candidateRepo.create(data);
            
            eventBus.publish('candidate.registered', { 
                candidateId: candidate._id, 
                name: candidate.name,
                status: candidate.status,
                recruiterId: candidate.ownedBy
            });
            return candidate;
        } catch (error) {
            if (error.code === 11000) {
                throw new Error(`A candidate with email ${data.email} is already active in the pipeline.`);
            }
            throw error;
        }
    }

    async getPipeline(recruiterId) {
        return candidateRepo.findAll(recruiterId);
    }

    async updateCandidate(id, data, recruiterId) {
        logger.info(`[CandidateService] Updating candidate: ${id} for recruiter: ${recruiterId}`);
        return candidateRepo.update(id, data, recruiterId);
    }

    async addNote(id, content, recruiterId, author = 'Recruiter') {
        const candidate = await candidateRepo.findById(id, recruiterId);
        if (!candidate) throw new Error('Unauthorized or Candidate not found');

        const note = { content, timestamp: new Date(), author };
        return candidateRepo.update(id, { 
            $push: { notes: note } 
        }, recruiterId);
    }

    async updateNote(id, noteId, content, recruiterId) {
        logger.info(`[CandidateService] Updating note: ${noteId} for candidate: ${id}`);
        // Let Mongoose handle the ID casting and positional update
        const update = { $set: { 'notes.$.content': content, 'notes.$.timestamp': new Date() } };
        const queryFilter = { 'notes._id': noteId };
        return candidateRepo.update(id, update, recruiterId, 'RECRUITER', queryFilter);
    }

    async deleteNote(id, noteId, recruiterId) {
        logger.info(`[CandidateService] Deleting note: ${noteId} for candidate: ${id}`);
        // Use $pull to remove item from array. No extraFilter needed here as id and recruiterId are enough to find candidate.
        return candidateRepo.update(id, {
            $pull: { notes: { _id: noteId } }
        }, recruiterId);
    }

    async removeCandidate(id, recruiterId) {
        logger.info(`[CandidateService] Removing candidate: ${id} for recruiter: ${recruiterId}`);
        const result = await candidateRepo.delete(id, recruiterId);
        if (result) {
            eventBus.publish('candidate.removed', { candidateId: id });
        }
        return result;
    }

    async bulkRemove(ids, recruiterId) {
        logger.info(`[CandidateService] Bulk removing ${ids.length} candidates for recruiter: ${recruiterId}`);
        const result = await candidateRepo.bulkDelete(ids, recruiterId);
        if (result.deletedCount > 0) {
            ids.forEach(id => {
                eventBus.publish('candidate.removed', { candidateId: id });
            });
        }
        return result;
    }
}

module.exports = new CandidateService();
