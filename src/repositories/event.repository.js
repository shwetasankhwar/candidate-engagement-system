const EventLog = require('../models/event.model');

class EventRepository {
    async create(data) {
        const event = new EventLog(data);
        await event.save();
        return event;
    }

    async getRecentEvents(limit = 50) {
        return EventLog.find().sort({ timestamp: -1 }).limit(limit).populate('candidateId', 'name');
    }
}

module.exports = new EventRepository();
