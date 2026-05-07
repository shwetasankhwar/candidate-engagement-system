const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
require('dotenv').config();
const mongoose = require('mongoose');
const Encryption = require('./src/utils/encryption');
const engagementService = require('./src/services/engagement.service');
const candidateRepo = require('./src/repositories/candidate.repository');
const Recruiter = require('./src/models/recruiter.model');

async function targetedPoll() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const recruiter = await Recruiter.findOne({ email: 'kamal97ankita@gmail.com' });
        
        const client = new ImapFlow({
            host: 'imap.gmail.com',
            port: 993,
            secure: true,
            auth: { 
                user: recruiter.email, 
                pass: Encryption.decrypt(recruiter.smtpPassword) 
            },
            logger: false
        });

        await client.connect();
        let lock = await client.getMailboxLock('INBOX');
        
        try {
            const targetEmail = 'danish786.aps@gmail.com';
            const sinceDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
            
            console.log(`Polling for ${targetEmail} since ${sinceDate.toISOString()}`);
            
            const searchResults = await client.fetch({ from: targetEmail, since: sinceDate }, { source: true, envelope: true });
            
            for await (let message of searchResults) {
                console.log(`MATCH found for ${targetEmail}: ${message.envelope.subject}`);
                const candidate = await candidateRepo.findOne({ email: targetEmail });
                if (candidate) {
                    const parsed = await simpleParser(message.source);
                    await engagementService.handleResponse(candidate._id, parsed.text, message.envelope.messageId);
                    console.log('Response processed successfully.');
                }
            }
        } finally {
            lock.release();
        }
        
        await client.logout();
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

targetedPoll();
