const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const logger = require('../utils/logger');
const configService = require('./config.service');
const engagementService = require('./engagement.service');
const candidateRepo = require('../repositories/candidate.repository');
const Recruiter = require('../models/recruiter.model');
const Encryption = require('../utils/encryption');

class InboxService {
    constructor() {
        this.client = null;
        this.isPolling = false;
    }

    async connect(recruiter = null) {
        let user, pass, host;

        if (recruiter) {
            user = recruiter.email;
            if (!recruiter.smtpPassword) {
                throw new Error(`No App Password set for ${user}. Please update your profile with a valid Gmail App Password.`);
            }
            pass = Encryption.decrypt(recruiter.smtpPassword);
            host = 'imap.gmail.com';
        } else {
            user = await configService.get('SMTP_USER');
            pass = await configService.get('SMTP_PASS');
            host = await configService.get('SMTP_HOST') || 'imap.gmail.com';
        }

        if (!user || !pass) throw new Error('Missing credentials');

        this.client = new ImapFlow({
            host: host.includes('imap') ? host : host.replace('smtp', 'imap'),
            port: 993,
            secure: true,
            auth: { user, pass },
            logger: false,
            connectionTimeout: 15000,
            greetingTimeout: 15000
        });

        // Validation for App Password structure
        const cleanPass = pass.replace(/\s/g, '');
        if (cleanPass.length !== 16) {
            logger.warn(`[InboxService] Warning: The password for ${user} does not look like a 16-character Gmail App Password. This may cause connection failures.`);
        }

        // Prevent unhandled error events from crashing the process
        this.client.on('error', err => {
            logger.warn(`[InboxService] IMAP Error: ${err.message}`);
        });

        await this.client.connect();
        const displayName = recruiter ? recruiter.name : (await configService.get('RECRUITER_NAME') || 'Default');
        logger.info(`[InboxService] Connected to inbox for ${displayName} (${user})`);
    }

    async pollForRecruiter(recruiter = null) {
        try {
            await this.connect(recruiter);
            let lock = await this.client.getMailboxLock('INBOX');
            try {
                // Search for messages from the last 7 days
                const sinceDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                
                logger.info(`[InboxService] Searching for messages since ${sinceDate.toDateString()} for ${recruiter ? recruiter.email : 'global'}`);

                // Use search first to get UIDs, then fetch them. This is more standard for ImapFlow.
                const uids = await this.client.search({
                    since: sinceDate
                });

                if (uids.length === 0) {
                    logger.info(`[InboxService] No new messages found in the last 7 days.`);
                    return;
                }

                logger.info(`[InboxService] Found ${uids.length} messages. Fetching envelopes...`);

                const fetchResults = await this.client.fetch(uids, { 
                    source: true, 
                    envelope: true, 
                    flags: true 
                });

                let count = 0;
                let matches = 0;

                for await (let message of fetchResults) {
                    count++;
                    if (!message.envelope.from || message.envelope.from.length === 0) continue;
                    
                    const fromEmail = message.envelope.from[0].address;
                    const subject = message.envelope.subject;
                    const messageId = message.envelope.messageId;
                    
                    // Robust email extraction (strip brackets and extra spaces if address contains them)
                    const cleanEmail = fromEmail.replace(/[<>]/g, '').trim();

                    // Escape and use regex for case-insensitive match
                    const escapedEmail = cleanEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    const candidate = await candidateRepo.findOne({ 
                        email: { $regex: new RegExp(`^${escapedEmail}$`, 'i') } 
                    });
                    
                    if (candidate) {
                        matches++;
                        logger.info(`[InboxService] [MATCH] Candidate: ${candidate.name} | From: ${cleanEmail} | Subject: ${subject}`);
                        
                        const parsed = await simpleParser(message.source);
                        await engagementService.handleResponse(candidate._id, parsed.text, messageId);
                        
                        // Mark as Seen if not already
                        if (message.flags && typeof message.flags.has === 'function' && !message.flags.has('\\Seen')) {
                            await this.client.messageFlagsAdd(message.uid, ['\\Seen'], { uid: true });
                        }
                    } else {
                        // Helpful log for debugging unknown senders
                        if (count % 10 === 0) { // Log every 10th skip to avoid spam but show activity
                            logger.info(`[InboxService] [SKIP] No candidate match for: ${cleanEmail}`);
                        }
                    }
                }
                logger.info(`[InboxService] Polling finished. Processed ${count} messages, found ${matches} matches for ${recruiter ? recruiter.email : 'global'}`);
            } finally {
                lock.release();
            }
            await this.client.logout();
        } catch (error) {
            if (error.message.includes('No App Password set')) {
                logger.warn(`[InboxService] ${error.message}`);
            } else {
                logger.error(`[InboxService] Polling error for ${recruiter ? recruiter.email : 'global'}: ${error.message}`);
            }
        }
    }

    async pollAllRecruiters() {
        if (this.isPolling) return;
        this.isPolling = true;

        try {
            const recruiters = await Recruiter.find({});
            logger.info(`[InboxService] Starting poll for ${recruiters.length} recruiters...`);
            
            for (const recruiter of recruiters) {
                await this.pollForRecruiter(recruiter);
            }
            
            // Also poll for global config if no recruiters (for backward compatibility)
            if (recruiters.length === 0) {
                await this.pollForRecruiter(null);
            }
        } catch (error) {
            logger.error(`[InboxService] Global polling error: ${error.message}`);
        } finally {
            this.isPolling = false;
        }
    }

    init() {
        // Poll every minute for dynamic updates
        setInterval(() => this.pollAllRecruiters(), 60 * 1000);
        // Initial poll
        setTimeout(() => this.pollAllRecruiters(), 10000);
    }
}

module.exports = new InboxService();
