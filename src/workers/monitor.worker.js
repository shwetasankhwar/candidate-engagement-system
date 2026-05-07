const cron = require('node-cron');
const engagementService = require('../services/engagement.service');

/**
 * Monitoring Engine: Runs daily at midnight to:
 * 1. Detect unresponsive candidates.
 * 2. Process automated follow-ups.
 * 3. Mark dropped candidates.
 */
class MonitoringEngine {
    start() {
        console.log('[MonitoringEngine] Initialization...');
        
        // Schedule for every day at midnight: '0 0 * * *'
        cron.schedule('0 0 * * *', async () => {
            console.log('[MonitoringEngine] Running daily bulk maintenance check...');
            try {
                await engagementService.runBulkMaintenance();
                console.log('[MonitoringEngine] Daily check completed successfully.');
            } catch (error) {
                console.error('[MonitoringEngine] Error during daily check:', error);
            }
        });

        console.log('[MonitoringEngine] Scheduled daily checks.');
    }

    async runNow() {
        console.log('[MonitoringEngine] Manual trigger...');
        await engagementService.runBulkMaintenance();
    }
}

module.exports = new MonitoringEngine();
