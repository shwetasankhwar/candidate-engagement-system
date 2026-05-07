const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    type: { 
        type: String, 
        required: true,
        enum: ['candidate_registered', 'followup_sent', 'candidate_responded', 'candidate_unresponsive']
    },
    subject: { type: String, required: true },
    action: { type: String, required: true },
    candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', index: true },
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Recruiter', index: true },
    priority: { 
        type: String, 
        enum: ['HIGH', 'MEDIUM', 'LOW'], 
        default: 'LOW' 
    },
    isRead: { 
        type: Boolean, 
        default: false 
    },
    metadata: { type: mongoose.Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

// Index for unread notifications and dashboard priority queue
activitySchema.index({ isRead: 1, priority: 1, timestamp: -1 });

module.exports = mongoose.model('Activity', activitySchema);
