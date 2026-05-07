const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function runSimulation() {
    console.log('🚀 Starting Candidate Engagement & Pipeline Agent Simulation...');

    try {
        // 1. Add a candidate
        console.log('\nStep 1: Adding a new candidate...');
        const candidateRes = await axios.post(`${BASE_URL}/add-candidate`, {
            name: 'John Doe',
            email: `john.doe.${Date.now()}@example.com`,
            jobRole: 'Software Engineer',
            lastResponseTime: new Date(Date.now() - 72 * 60 * 60 * 1000) // 72 hours ago (unresponsive)
        });
        const candidate = candidateRes.data;
        console.log(`✅ Candidate added: ${candidate.name} (ID: ${candidate._id})`);

        // 2. Trigger monitoring engine manually to detect and send follow-up
        console.log('\nStep 2: Triggering follow-up process...');
        await axios.post(`${BASE_URL}/send-followup`);
        console.log('✅ Follow-up process triggered.');

        // 3. Get candidate status
        console.log('\nStep 3: Checking candidate status transition...');
        const updatedCandidatesRes = await axios.get(`${BASE_URL}/candidates`);
        const updatedCandidate = updatedCandidatesRes.data.find(c => c._id === candidate._id);
        console.log(`📊 Status: ${updatedCandidate.status}, Follow-up Count: ${updatedCandidate.followUpCount}`);

        // 4. Simulate a response
        console.log('\nStep 4: Simulating candidate response ("Yes, I am interested")...');
        await axios.post(`${BASE_URL}/receive-response`, {
            candidateId: candidate._id,
            reply: 'Yes, I am definitely interested, let\'s talk!'
        });
        console.log('✅ Response received.');

        // 5. Check final status and engagement score
        console.log('\nStep 5: Verifying final status and engagement score...');
        const finalCandidatesRes = await axios.get(`${BASE_URL}/candidates`);
        const finalCandidate = finalCandidatesRes.data.find(c => c._id === candidate._id);
        console.log(`📊 Final Status: ${finalCandidate.status}`);
        console.log(`⭐️ Engagement Score: ${finalCandidate.engagementScore}`);
        
        // 6. Check Analytics
        console.log('\nStep 6: Fetching Analytics...');
        const analyticsRes = await axios.get(`${BASE_URL}/analytics`);
        console.log('📊 Analytics Overview:', JSON.stringify(analyticsRes.data, null, 2));

        console.log('\n✨ Simulation completed successfully!');
    } catch (error) {
        console.error('❌ Simulation failed:', error.response ? error.response.data : error.message);
        console.log('\n[TIP] Make sure the server is running (npm start) and MongoDB/Redis are accessible.');
    }
}

runSimulation();
