const { ImapFlow } = require('imapflow');
require('dotenv').config();
const Encryption = require('./src/utils/encryption');
const mongoose = require('mongoose');

async function searchIMAP() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const Recruiter = mongoose.model('Recruiter', new mongoose.Schema({ email: String, smtpPassword: String }, { strict: false }));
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
            const emailsToSearch = ['danish4@wattmonk.com', 'ravikumar11@wattmonk.com', 'danish786.aps@gmail.com', 'ss03091998@gmail.com'];
            console.log('Searching for emails from:', emailsToSearch);
            
            for (const email of emailsToSearch) {
                console.log(`\nSearching for: ${email}`);
                const searchResults = await client.fetch({ from: email }, { envelope: true });
                let msgCount = 0;
                for await (let msg of searchResults) {
                    msgCount++;
                    console.log(`Found [${msgCount}]: Subject: ${msg.envelope.subject} | Date: ${msg.envelope.date}`);
                }
                if (msgCount === 0) console.log('No messages found.');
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

searchIMAP();
