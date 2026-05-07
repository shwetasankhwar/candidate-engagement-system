const EventEmitter = require('events');

class EventBus extends EventEmitter {
    constructor() {
        super();
        this.on('error', (err) => {
            console.error('[EventBus] Error occurred:', err);
        });
    }

    publish(eventName, payload) {
        console.log(`[EventBus] Publishing event: ${eventName}`);
        this.emit(eventName, payload);
    }

    subscribe(eventName, handler) {
        this.on(eventName, handler);
    }
}

module.exports = new EventBus();
