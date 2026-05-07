const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    jobRole: { type: String },
    status: { 
        type: String, 
        enum: ['active', 'unresponsive', 'warm', 'cold', 'dropped', 'interested', 'closed', 'paused'], 
        default: 'active' 
    },
    isPaused: { type: Boolean, default: false },
    notes: [{
        content: String,
        timestamp: { type: Date, default: Date.now },
        author: { type: String, default: 'Recruiter' }
    }],
    lastResponseTime: { type: Date, default: Date.now },
    lastContactedTime: { type: Date, default: Date.now },
    followUpCount: { type: Number, default: 0 },
    engagementScore: { type: Number, default: 100 },
    engagementTrend: { type: Number, default: 0 },
    qualityScore: { type: Number, default: 0 },
    metadata: { type: mongoose.Schema.Types.Mixed },
    ownedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Recruiter' },
    deletedAt: { type: Date }
}, { timestamps: true });

// Ensure indices for performance and uniqueness
candidateSchema.index({ status: 1 });
// Partial unique index: only unique for candidates NOT deleted
candidateSchema.index({ email: 1 }, { 
    unique: true, 
    partialFilterExpression: { deletedAt: { $exists: false } } 
});

module.exports = mongoose.model('Candidate', candidateSchema);
