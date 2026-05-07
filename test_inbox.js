const mongoose = require('mongoose');
require('dotenv').config();
const conversationService = require('./src/services/conversation.service');

async function testInbox() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const recruiterId = 'YOUR_RECRUITER_ID_HERE'; // Generic Recruiter ID
        console.log('Testing inbox for recruiter:', recruiterId);
        
        const inbox = await conversationService.getInbox(recruiterId);
        console.log('Inbox length:', inbox.length);
        console.log('Inbox content:', JSON.stringify(inbox, null, 2));
        
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

testInbox();
