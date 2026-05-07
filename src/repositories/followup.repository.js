const FollowUpLog = require('../models/followup.model');
const AuditLog = require('../models/audit.model');

class FollowUpRepository {
    async create(data) {
        const log = new FollowUpLog(data);
        await log.save();
        return log;
    }

    async findByCandidateId(candidateId) {
        return FollowUpLog.find({ candidateId }).sort({ timestamp: -1 });
    }

    async markResponded(candidateId) {
        return FollowUpLog.updateMany(
            { candidateId, responseReceived: false },
            { $set: { responseReceived: true } }
        );
    }
}

module.exports = new FollowUpRepository();
