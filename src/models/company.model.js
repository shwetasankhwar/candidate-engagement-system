const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    domain: {
        type: String,
        unique: true,
        trim: true,
        lowercase: true
    },
    settings: {
        theme: { type: String, default: 'dark' },
        allowedDomains: [String],
        maxCandidates: { type: Number, default: 1000 }
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Company', companySchema);
