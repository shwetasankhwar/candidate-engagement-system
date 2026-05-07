const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    candidateId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Candidate', 
        required: true,
        index: true 
    },
    recruiterId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Recruiter',
        required: true,
        index: true
    },
    sender: { 
        type: String, 
        enum: ['AI', 'RECRUITER', 'CANDIDATE', 'SYSTEM'], 
        required: true 
    },
    channel: {
        type: String,
        enum: ['email', 'sms', 'system'],
        default: 'email'
    },
    threadId: {
        type: String,
        index: true
    },
    text: { 
        type: String, 
        required: true 
    },
    isRead: { 
        type: Boolean, 
        default: false 
    },
    metadata: { 
        type: mongoose.Schema.Types.Mixed 
    },
    timestamp: { 
        type: Date, 
        default: Date.now 
    }
}, { timestamps: true });

// Ensure thread queries are fast
messageSchema.index({ candidateId: 1, timestamp: -1 });

module.exports = mongoose.model('Message', messageSchema);
