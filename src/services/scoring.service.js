const logger = require('../utils/logger');
const Candidate = require('../models/candidate.model');

class ScoringService {
    calculateEngagementScore(candidate) {
        let score = 100;
        const now = new Date();

        // 1. Recency Penalty (40% weight)
        // No response for > 2 days starts dropping score
        const hoursSinceLastResponse = (now - new Date(candidate.lastResponseTime)) / (1000 * 60 * 60);
        if (hoursSinceLastResponse > 48) {
            const daysOver = (hoursSinceLastResponse - 48) / 24;
            score -= Math.min(40, daysOver * 5); // Drops 5 points per day after 48h
        }

        // 2. Attempt Penalty (20% weight)
        // Each follow-up nudge without a response reduces score
        if (candidate.followUpCount > 0) {
            score -= (candidate.followUpCount * 5); // 5 points per nudge
        }

        // 3. Status Weight (40% weight)
        if (candidate.status === 'unresponsive') score -= 20;
        if (candidate.status === 'warm') score += 10;
        if (candidate.status === 'interested') score += 20;
        if (candidate.status === 'dropped') score = 0;

        // Normalize
        return Math.max(0, Math.min(100, Math.round(score)));
    }

    async refreshAllScores() {
        logger.info('[ScoringService] Starting batch score recalculation...');
        const candidates = await Candidate.find({});
        
        for (const candidate of candidates) {
            const newScore = this.calculateEngagementScore(candidate);
            const trend = newScore - candidate.engagementScore;
            
            await Candidate.findByIdAndUpdate(candidate._id, {
                engagementScore: newScore,
                engagementTrend: trend
            });
        }
        logger.info('[ScoringService] Batch score recalculation complete.');
    }

    init() {
        // Run every hour
        setInterval(() => this.refreshAllScores(), 60 * 60 * 1000);
    }
}

module.exports = new ScoringService();
