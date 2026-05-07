const { Queue } = require('bullmq');
const Redis = require('ioredis');

const redisConnection = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
});

const followUpQueue = new Queue('follow-up-queue', { connection: redisConnection });

module.exports = { followUpQueue, redisConnection };
