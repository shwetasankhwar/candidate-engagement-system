const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
    entityId: { type: mongoose.Schema.Types.ObjectId, required: true },
    entityType: { type: String, enum: ['Candidate', 'FollowUp'], required: true },
    action: { type: String, required: true },
    actor: { type: String, default: 'SYSTEM' },
    oldState: { type: mongoose.Schema.Types.Mixed },
    newState: { type: mongoose.Schema.Types.Mixed },
    metadata: { type: mongoose.Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

auditLogSchema.index({ entityId: 1, action: 1, timestamp: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
