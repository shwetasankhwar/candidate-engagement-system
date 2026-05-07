const Message = require('../models/message.model');
const Conversation = require('../models/conversation.model');
const Candidate = require('../models/candidate.model');
const socketService = require('./socket.service');
const aiService = require('./ai.service');
const logger = require('../utils/logger');

class ConversationService {
    /**
     * Save a new message and update the conversation summary
     */
    async saveMessage(data) {
        try {
            // Deduplication check for email threadIds
            if (data.threadId && data.sender === 'CANDIDATE') {
                const existing = await Message.findOne({ threadId: data.threadId });
                if (existing) {
                    logger.info(`[ConversationService] Skipping duplicate message with threadId: ${data.threadId}`);
                    return existing;
                }
            }

            const message = new Message({
                ...data,
                timestamp: data.timestamp || new Date()
            });
            await message.save();

            const mongoose = require('mongoose');
            const rId = typeof data.recruiterId === 'string' ? new mongoose.Types.ObjectId(data.recruiterId) : data.recruiterId;
            const cId = typeof data.candidateId === 'string' ? new mongoose.Types.ObjectId(data.candidateId) : data.candidateId;

            // Upsert conversation summary
            await Conversation.findOneAndUpdate(
                { recruiterId: rId, candidateId: cId },
                {
                    lastMessage: {
                        text: data.text,
                        sender: data.sender,
                        timestamp: message.timestamp
                    },
                    lastUpdated: message.timestamp,
                    $inc: { unreadCount: data.sender === 'CANDIDATE' ? 1 : 0 }
                },
                { upsert: true, new: true }
            );

            // Emit to UI
            socketService.emitToAll('MESSAGE_RECEIVED', message);
            
            // If it's a candidate message, trigger a generic event for broader system awareness
            if (data.sender === 'CANDIDATE') {
                socketService.emitToAll('candidate.responded', {
                    candidateId: data.candidateId,
                    text: data.text
                });
            }

            logger.info(`[ConversationService] Saved ${data.sender} message for candidate ${data.candidateId}`);
            return message;
        } catch (error) {
            logger.error(`[ConversationService] Error saving message: ${error.message}`);
            throw error;
        }
    }

    /**
     * Get all messages for a specific candidate
     */
    async getThread(candidateId, recruiterId) {
        // Verify ownership
        const candidate = await Candidate.findOne({ _id: candidateId, ownedBy: recruiterId });
        if (!candidate) throw new Error('Unauthorized access to conversation');

        // Mark as read when thread is opened
        await this.markAsRead(candidateId, recruiterId);

        return Message.find({ candidateId })
            .sort({ timestamp: 1 })
            .lean();
    }

    /**
     * Get list of conversations with last message (Inbox summary)
     */
    async getInbox(recruiterId) {
        const mongoose = require('mongoose');
        const rId = typeof recruiterId === 'string' ? new mongoose.Types.ObjectId(recruiterId) : recruiterId;
        
        return Conversation.find({ recruiterId: rId })
            .populate('candidateId', 'name email status jobRole')
            .sort({ lastUpdated: -1 })
            .lean()
            .then(convs => convs
                .filter(c => c.candidateId) // Safely ignore conversations for deleted/missing candidates
                .map(c => ({
                    ...c.candidateId,
                    _id: String(c.candidateId._id),
                    lastMessage: c.lastMessage,
                    unreadCount: c.unreadCount,
                    lastUpdated: c.lastUpdated
                })));
    }

    /**
     * Mark all messages in a thread as read
     */
    async markAsRead(candidateId, recruiterId) {
        await Message.updateMany(
            { candidateId, recruiterId, isRead: false },
            { isRead: true }
        );

        await Conversation.findOneAndUpdate(
            { candidateId, recruiterId },
            { unreadCount: 0 }
        );
        
        // Notify UI to clear badges
        socketService.emitToAll('MESSAGES_READ', { candidateId });
    }

    /**
     * Generate AI suggestion for a reply
     */
    async generateAISuggestion(candidateId, recruiterId) {
        const messages = await this.getThread(candidateId, recruiterId);
        const threadText = messages
            .map(m => `${m.sender}: ${m.text}`)
            .join('\n');
        
        const prompt = `Based on the following conversation thread between a recruiter and a candidate, generate a professional and helpful reply from the recruiter.
        
        Thread:
        ${threadText}
        
        recruiter reply:`;

        const suggestion = await aiService.generateResponse(prompt);
        return suggestion;
    }
}

module.exports = new ConversationService();
