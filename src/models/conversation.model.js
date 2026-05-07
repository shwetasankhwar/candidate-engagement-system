const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
    recruiterId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Recruiter',
        required: true,
        index: true
    },
    candidateId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Candidate',
        required: true,
        index: true
    },
    lastMessage: {
        text: String,
        sender: String,
        timestamp: { type: Date, default: Date.now }
    },
    unreadCount: {
        type: Number,
        default: 0
    },
    lastUpdated: {
        type: Date,
        default: Date.now,
        index: true
    }
}, { timestamps: true });

// Ensure unique conversation per recruiter-candidate pair
conversationSchema.index({ recruiterId: 1, candidateId: 1 }, { unique: true });

module.exports = mongoose.model('Conversation', conversationSchema);
