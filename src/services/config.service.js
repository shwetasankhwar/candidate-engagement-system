const SystemConfig = require('../models/config.model');

class ConfigService {
    constructor() {
        this.defaults = {
            'FOLLOWUP_THRESHOLD_HOURS': 48,
            'MAX_FOLLOWUP_ATTEMPTS': 5,
            'ENGAGEMENT_AUTO_DROP': true
        };
    }

    async get(key) {
        // First check database for runtime overrides
        const config = await SystemConfig.findOne({ key });
        if (config) return config.value;

        // Then check environment variables
        if (process.env[key] !== undefined) {
            const envValue = process.env[key];
            // Convert to number if possible
            return isNaN(envValue) ? envValue : Number(envValue);
        }

        return this.defaults[key];
    }

    async set(key, value) {
        return SystemConfig.findOneAndUpdate(
            { key },
            { value },
            { upsert: true, new: true }
        );
    }
}

module.exports = new ConfigService();
