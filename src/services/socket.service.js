const socketIo = require('socket.io');
const eventBus = require('../utils/eventBus');
const logger = require('../utils/logger');

class SocketService {
    constructor() {
        this.io = null;
    }

    init(server) {
        this.io = socketIo(server, {
            cors: {
                origin: "*",
                methods: ["GET", "POST"]
            }
        });
        logger.info('[SocketService] WebSocket server initialized.');

        this.io.on('connection', (socket) => {
            logger.info(`[SocketService] New client connected: ${socket.id}`);
            socket.on('disconnect', () => logger.info(`[SocketService] Client disconnected`));
        });

        this.setupEventListeners();
    }

    emitToAll(eventName, payload) {
        if (this.io) {
            this.io.emit(eventName, payload);
            logger.debug(`[SocketService] Emitted ${eventName} to all clients`);
        }
    }

    setupEventListeners() {
        // Forward EventBus events to WebSocket clients
        const eventsToForward = [
            'candidate.registered',
            'candidate.unresponsive',
            'followup.sent',
            'candidate.responded',
            'candidate.score_updated'
        ];

        eventsToForward.forEach(eventName => {
            eventBus.subscribe(eventName, (payload) => {
                if (this.io) {
                    this.io.emit(eventName, payload);
                }
            });
        });
    }
}

module.exports = new SocketService();
