const mongoose = require('mongoose');
require('dotenv').config();
const engagementService = require('./src/services/engagement.service');
const Candidate = require('./src/models/candidate.model');
const Message = require('./src/models/message.model');

async function recover() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        
        // Find all active candidates owned by ankita (69f1db1feee7c85106b36d7c)
        const candidates = await Candidate.find({ 
            ownedBy: new mongoose.Types.ObjectId('69f1db1feee7c85106b36d7c'),
            deletedAt: { $exists: false } 
        }).lean();
        
        console.log('--- Starting Outreach Recovery ---');
        for (const c of candidates) {
            const msgCount = await Message.countDocuments({ candidateId: c._id });
            if (msgCount === 0) {
                console.log(`Triggering initial outreach for: ${c.name} (${c.email})`);
                try {
                    await engagementService.nudgeCandidate(c._id);
                    console.log(`Success: Initial email sent to ${c.name}`);
                } catch (err) {
                    console.error(`Failed: Could not email ${c.name}: ${err.message}`);
                }
            } else {
                console.log(`Skipping ${c.name}: Already has ${msgCount} messages.`);
            }
        }
        
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

recover();
