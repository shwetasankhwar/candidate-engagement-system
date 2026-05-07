const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Encryption = require('../utils/encryption');

const recruiterSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    smtpPassword: {
        type: String
    },
    role: {
        type: String,
        default: 'Lead Recruiter'
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company'
    },
    settings: {
        engagement: {
            threshold: { type: Number, default: 48 },
            maxAttempts: { type: Number, default: 5 },
            autoDrop: { type: Boolean, default: true }
        },
        ai: {
            tone: { type: String, default: 'Professional' },
            contextWindow: { type: String, default: 'Last 10 messages' }
        },
        notifications: {
            candidateReplies: { type: Boolean, default: true },
            dailySummary: { type: Boolean, default: true },
            followUpAlerts: { type: Boolean, default: true }
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Hash password and Encrypt SMTP password before saving
recruiterSchema.pre('save', async function(next) {
    if (this.isModified('password')) {
        this.password = await bcrypt.hash(this.password, 10);
    }
    if (this.isModified('smtpPassword') && this.smtpPassword) {
        // Strip any spaces (common in Google App Passwords)
        const cleanPass = this.smtpPassword.replace(/\s+/g, '');
        this.smtpPassword = Encryption.encrypt(cleanPass);
    }
    next();
});

// Method to compare password
recruiterSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Recruiter', recruiterSchema);
