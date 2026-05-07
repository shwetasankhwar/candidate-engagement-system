const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const firstNames = ['James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Charles', 'Karen'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];
const domains = ['example.com', 'test.com', 'dummy.io', 'recruittest.net'];
const stages = ['applied', 'screening', 'interview', 'offer'];

function getRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function generateCandidates(count) {
    const candidates = [];
    const now = new Date();

    for (let i = 0; i < count; i++) {
        const name = `${getRandom(firstNames)} ${getRandom(lastNames)}`;
        const email = `${name.replace(' ', '.').toLowerCase()}.${i}@${getRandom(domains)}`;
        const stage = getRandom(stages);
        
        // Distribution weights
        const rand = Math.random();
        let status, followUpCount, score, lastResponseAt, lastContactedAt;

        if (rand < 0.40) { // 40% active
            status = 'active';
            followUpCount = Math.floor(Math.random() * 2);
            score = 70 + Math.floor(Math.random() * 31);
            lastResponseAt = new Date(now.getTime() - Math.random() * 48 * 60 * 60 * 1000); // last 48h
        } else if (rand < 0.65) { // 25% unresponsive
            status = 'unresponsive';
            followUpCount = 1 + Math.floor(Math.random() * 4);
            score = 30 + Math.floor(Math.random() * 40);
            lastResponseAt = new Date(now.getTime() - (2 + Math.random() * 5) * 24 * 60 * 60 * 1000); // 2-7 days ago
        } else if (rand < 0.85) { // 20% interested
            status = 'interested';
            followUpCount = 0;
            score = 85 + Math.floor(Math.random() * 16);
            lastResponseAt = new Date(now.getTime() - Math.random() * 24 * 60 * 60 * 1000); // last 24h
        } else { // 15% dropped
            status = 'dropped';
            followUpCount = 3 + Math.floor(Math.random() * 3);
            score = Math.floor(Math.random() * 31);
            lastResponseAt = new Date(now.getTime() - (7 + Math.random() * 20) * 24 * 60 * 60 * 1000); // 1-4 weeks ago
        }

        lastContactedAt = new Date(now.getTime() - Math.random() * 24 * 60 * 60 * 1000);
        const createdAt = new Date(now.getTime() - (Math.random() * 60) * 24 * 60 * 60 * 1000);
        const updatedAt = new Date(now.getTime() - (Math.random() * 2) * 24 * 60 * 60 * 1000);

        candidates.push({
            id: uuidv4(),
            name,
            email,
            phone: `+1-${Math.floor(100+Math.random()*900)}-${Math.floor(100+Math.random()*900)}-${Math.floor(1000+Math.random()*9000)}`,
            status,
            stage,
            lastContactedAt: lastContactedAt.toISOString(),
            lastResponseAt: status === 'dropped' && Math.random() > 0.5 ? null : lastResponseAt.toISOString(),
            followUpCount,
            score,
            createdAt: createdAt.toISOString(),
            updatedAt: updatedAt.toISOString()
        });
    }

    return candidates;
}

const data = generateCandidates(300);
fs.writeFileSync('candidates.json', JSON.stringify(data, null, 2));
console.log('Successfully generated 300 candidates in candidates.json');

