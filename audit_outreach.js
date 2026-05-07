const mongoose = require('mongoose');
require('dotenv').config();

async function audit() {
    await mongoose.connect(process.env.MONGODB_URI);
    const Candidate = mongoose.model('Candidate', new mongoose.Schema({}, { strict: false }));
    const Message = mongoose.model('Message', new mongoose.Schema({}, { strict: false }));
    
    // Find all active candidates (not deleted)
    const candidates = await Candidate.find({ deletedAt: { $exists: false } }).lean();
    
    console.log('--- Candidate Outreach Audit ---');
    for (const c of candidates) {
        const msgCount = await Message.countDocuments({ candidateId: c._id });
        console.log(`Candidate: ${c.name} | Email: ${c.email} | Message Count: ${msgCount} | Status: ${c.status}`);
    }
    
    process.exit(0);
}

audit().catch(err => {
    console.error(err);
    process.exit(1);
});
