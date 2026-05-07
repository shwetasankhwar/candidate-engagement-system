const mongoose = require('mongoose');

const eventLogSchema = new mongoose.Schema({
    candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
    type: { 
        type: String, 
        enum: ['FOLLOW_UP_SENT', 'RESPONSE_RECEIVED', 'STATUS_CHANGE', 'SCORE_UPDATE'], 
        required: true 
    },
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Recruiter', index: true },
    timestamp: { type: Date, default: Date.now },
    metadata: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

eventLogSchema.index({ recruiterId: 1, timestamp: -1 });

module.exports = mongoose.model('EventLog', eventLogSchema);
