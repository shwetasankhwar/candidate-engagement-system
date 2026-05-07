const mongoose = require('mongoose');
const Candidate = require('../src/models/candidate.model');
const Activity = require('../src/models/activity.model');
const communicationController = require('../src/controllers/communication.controller');

async function testSearch() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect('mongodb://localhost:27017/candidate_agent');
        console.log('Connected.');

        // 1. Create test data
        const testCandidate = await Candidate.create({
            name: 'Search Test Garima',
            email: 'garima_test@gmail.com',
            jobRole: 'Frontend Developer'
        });
        console.log('Test candidate created.');

        await Activity.create({
            type: 'candidate_responded',
            subject: 'Search Test Garima',
            action: 'responded to the search test.',
            candidateId: testCandidate._id,
            priority: 'HIGH'
        });
        console.log('Test activity created.');

        // 2. Mock req/res for the controller
        const req = { query: { q: 'Garima' } };
        const res = {
            json: (data) => {
                console.log('Search Results:', JSON.stringify(data, null, 2));
                if (data.candidates.length > 0 && data.activities.length > 0) {
                    console.log('✅ Search verification successful!');
                } else {
                    console.error('❌ Search verification failed: No results found.');
                }
            },
            status: (code) => ({ json: (data) => console.error(`Error ${code}:`, data) })
        };

        await communicationController.globalSearch(req, res);

        // Cleanup
        await Candidate.deleteOne({ _id: testCandidate._id });
        await Activity.deleteMany({ candidateId: testCandidate._id });
        console.log('Cleanup complete.');

        await mongoose.disconnect();
    } catch (error) {
        console.error('Verification script failed:', error);
        process.exit(1);
    }
}

testSearch();
