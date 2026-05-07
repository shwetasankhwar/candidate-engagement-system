
try {
    console.log('Loading Recruiter model...');
    require('./src/models/recruiter.model');
    console.log('Loading Candidate model...');
    require('./src/models/candidate.model');
    console.log('Loading Message model...');
    require('./src/models/message.model');
    console.log('Loading Conversation model...');
    require('./src/models/conversation.model');
    console.log('Loading Activity model...');
    require('./src/models/activity.model');
    console.log('Loading Event model...');
    require('./src/models/event.model');
    
    console.log('Loading AI Service...');
    require('./src/services/ai.service');
    console.log('Loading Conversation Service...');
    require('./src/services/conversation.service');
    console.log('Loading Engagement Service...');
    require('./src/services/engagement.service');
    console.log('Loading Inbox Service...');
    require('./src/services/inbox.service');
    console.log('Loading Event Orchestrator...');
    require('./src/services/event.orchestrator');
    
    console.log('All modules loaded successfully!');
} catch (error) {
    console.error('FAILED to load modules:', error.message);
    console.error(error.stack);
}
