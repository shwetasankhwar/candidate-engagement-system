const mongoose = require('mongoose');
const ConversationService = require('../src/services/conversation.service');
const Activity = require('../src/models/activity.model');
const Message = require('../src/models/message.model');
const Candidate = require('../src/models/candidate.model');
const logger = require('../src/utils/logger');

async function verify() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect('mongodb://localhost:27017/candidate_agent');
        console.log('Connected.');
        
        // Ensure ActivityService is listening
        require('../src/services/activity.service');

        // 1. Create a test candidate
        const candidate = await Candidate.create({
            name: 'Verification Test',
            email: 'verify@test.com',
            jobRole: 'Software Engineer'
        });
        console.log('Test candidate created:', candidate._id);

        // 2. Simulate candidate response via EngagementService
        const EngagementService = require('../src/services/engagement.service');
        await EngagementService.handleResponse(candidate._id, 'I am very interested in this role!');
        console.log('EngagementService.handleResponse called.');

        // 3. Wait a bit for async tasks
        await new Promise(r => setTimeout(r, 500));

        // 3. Get thread
        const thread = await ConversationService.getThread(candidate._id);
        console.log('Thread length:', thread.length);
        if (thread.length !== 1) throw new Error('Thread should have 1 message');

        // 4. Get inbox
        const inbox = await ConversationService.getInbox();
        console.log('Inbox count:', inbox.length);

        // 5. Check if activity was created
        const activity = await Activity.findOne({ candidateId: candidate._id });
        console.log('Activity found:', activity ? 'Yes' : 'No');

        // Cleanup
        await Candidate.deleteOne({ _id: candidate._id });
        await Message.deleteMany({ candidateId: candidate._id });
        await Activity.deleteMany({ candidateId: candidate._id });
        console.log('Cleanup complete.');

        await mongoose.disconnect();
        console.log('Verification successful!');
    } catch (error) {
        console.error('Verification failed:', error);
        process.exit(1);
    }
}

verify();
