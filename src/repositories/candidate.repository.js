const Candidate = require('../models/candidate.model');
const AuditLog = require('../models/audit.model');
const logger = require('../utils/logger');

class CandidateRepository {
    async create(data) {
        const candidate = new Candidate(data);
        await candidate.save();
        await this.logAction(candidate._id, 'CREATE', null, candidate);
        return candidate;
    }

    async findById(id, recruiterId = null) {
        const filter = { _id: id };
        if (recruiterId) filter.ownedBy = recruiterId;
        return Candidate.findOne(filter);
    }

    async findOne(filter) {
        return Candidate.findOne(filter);
    }

    async findAll(recruiterId = null) {
        const filter = { deletedAt: { $exists: false } };
        if (recruiterId) filter.ownedBy = recruiterId;
        return Candidate.find(filter).sort({ engagementScore: -1 });
    }

    async update(id, updateData, recruiterId = null, actor = 'SYSTEM', extraFilter = {}) {
        const filter = { _id: id, deletedAt: { $exists: false }, ...extraFilter };
        if (recruiterId) filter.ownedBy = recruiterId;

        logger.info(`[CandidateRepo] Attempting update for ID: ${id} with extraFilter: ${JSON.stringify(extraFilter)}`);
        
        const oldState = await Candidate.findOne(filter);
        if (!oldState) {
            logger.warn(`[CandidateRepo] Document not found for update. Filter: ${JSON.stringify(filter)}`);
            throw new Error('Unauthorized or Candidate not found');
        }

        const newState = await Candidate.findOneAndUpdate(filter, updateData, { new: true });
        
        if (newState) {
            await this.logAction(id, 'UPDATE', oldState, newState, actor);
        }
        return newState;
    }

    async delete(id, recruiterId = null, actor = 'SYSTEM') {
        const filter = { _id: id, deletedAt: { $exists: false } };
        if (recruiterId) filter.ownedBy = recruiterId;

        const oldState = await Candidate.findOne(filter);
        if (!oldState) throw new Error('Unauthorized or Candidate not found');

        // Soft delete: set deletedAt
        const result = await Candidate.findOneAndUpdate(filter, { 
            $set: { deletedAt: new Date() } 
        }, { new: true });

        if (result) {
            await this.logAction(id, 'DELETE', oldState, null, actor);
        }
        return result;
    }

    async bulkDelete(ids, recruiterId, actor = 'SYSTEM') {
        const filter = { _id: { $in: ids }, ownedBy: recruiterId, deletedAt: { $exists: false } };
        const candidates = await Candidate.find(filter);
        
        const result = await Candidate.updateMany(filter, { 
            $set: { deletedAt: new Date() } 
        });
        
        if (result.modifiedCount > 0) {
            // Log for each candidate
            for (const candidate of candidates) {
                await this.logAction(candidate._id, 'DELETE', candidate, null, actor);
            }
        }
        return result;
    }

    async logAction(entityId, action, oldState, newState, actor = 'SYSTEM') {
        try {
            await AuditLog.create({
                entityId,
                entityType: 'Candidate',
                action,
                oldState,
                newState,
                actor
            });
        } catch (err) {
            logger.error(`[CandidateRepo] Audit log failed: ${err.message}`);
        }
    }
}

module.exports = new CandidateRepository();
