const mongoose = require('mongoose');

const followUpLogSchema = new mongoose.Schema({
    candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
    message: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    channel: { type: String, enum: ['email', 'whatsapp', 'sms'], default: 'email' },
    responseReceived: { type: Boolean, default: false },
    attemptNumber: { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model('FollowUpLog', followUpLogSchema);
