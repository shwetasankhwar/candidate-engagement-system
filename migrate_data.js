require('dotenv').config();
const mongoose = require('mongoose');
const Recruiter = require('./src/models/recruiter.model');
const Candidate = require('./src/models/candidate.model');
const Activity = require('./src/models/activity.model');
const Message = require('./src/models/message.model');

async function migrate() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB for migration');

        const userRecruiter = await Recruiter.findOne({ email: 'RECRUITER_EMAIL_TO_MIGRATE' });
        if (!userRecruiter) {
            console.error('Target recruiter RECRUITER_EMAIL_TO_MIGRATE not found');
            process.exit(1);
        }

        const rid = userRecruiter._id;
        console.log(`Migrating orphaned data to Recruiter ID: ${rid}`);

        const candidates = await Candidate.updateMany(
            { ownedBy: { $exists: false } },
            { $set: { ownedBy: rid } }
        );
        console.log(`Updated ${candidates.modifiedCount} orphaned candidates`);

        const activities = await Activity.updateMany(
            { recruiterId: { $exists: false } },
            { $set: { recruiterId: rid } }
        );
        console.log(`Updated ${activities.modifiedCount} orphaned activities`);

        const messages = await Message.updateMany(
            { recruiterId: { $exists: false } },
            { $set: { recruiterId: rid } }
        );
        console.log(`Updated ${messages.modifiedCount} orphaned messages`);

        console.log('Migration completed successfully');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

migrate();
