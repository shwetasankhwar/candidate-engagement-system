const mongoose = require('mongoose');
const logger = require('./logger');

function setupGracefulShutdown(server) {
    const shutdown = (signal) => {
        logger.info(`[Shutdown] Received ${signal}. Starting graceful shutdown...`);
        
        server.close(async () => {
            logger.info('[Shutdown] HTTP server closed.');
            
            try {
                await mongoose.connection.close();
                logger.info('[Shutdown] MongoDB connection closed.');
                process.exit(0);
            } catch (err) {
                logger.error(`[Shutdown] Error during cleanup: ${err.message}`);
                process.exit(1);
            }
        });

        // Force shutdown after 10s
        setTimeout(() => {
            logger.error('[Shutdown] Forced shutdown after timeout.');
            process.exit(1);
        }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
}

module.exports = setupGracefulShutdown;
