const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../utils/logger');

class AIService {
    constructor() {
        this.genAI = null;
        this.model = null;
        this.isEnabled = false;
        this.init();
    }

    init() {
        const apiKey = process.env.GEMINI_API_KEY;
        const modelName = process.env.AI_MODEL || 'gemini-1.5-flash';

        if (apiKey) {
            try {
                this.genAI = new GoogleGenerativeAI(apiKey);
                this.model = this.genAI.getGenerativeModel({ model: modelName });
                this.isEnabled = true;
                logger.info(`[AIService] Gemini AI Engine initialized with model: ${modelName}`);
            } catch (error) {
                logger.error(`[AIService] Failed to initialize Gemini: ${error.message}`);
                this.isEnabled = false;
            }
        } else {
            logger.warn('[AIService] GEMINI_API_KEY missing. Running in simulation mode.');
            this.isEnabled = false;
        }
    }

    async generateFollowUpMessage(candidate, attempt) {
        const getFallback = () => {
            const templates = [
                `Hi ${candidate.name}, checking in on the ${candidate.jobRole} role. Curious if you've seen my previous message?`,
                `Hi ${candidate.name}, hope you're doing well! Just wanted to nudge you about the ${candidate.jobRole} position.`,
                `Hi ${candidate.name}, we're still very interested in your profile. Let me know if you have 5 minutes to chat.`,
                `Hi ${candidate.name}, final check-in for the ${candidate.jobRole} role. We'd love to hear from you.`,
                `Hi ${candidate.name}, closing this thread for now. Feel free to reach out if your status changes!`
            ];
            return templates[attempt - 1] || templates[0];
        };

        if (!this.isEnabled) {
            logger.info(`[SIMULATION] Generating follow-up for ${candidate.name} (Attempt ${attempt})`);
            return getFallback();
        }

        return this.withRetry(async () => {
            const prompt = `You are a professional recruitment assistant called "Candidate Engagement and Pipeline Agent". 
            Write a short, polite, and personalized follow-up email to a candidate named ${candidate.name} for the position of ${candidate.jobRole}.
            This is follow-up attempt #${attempt}. 
            The goal is to keep them engaged without being pushy. 
            Keep it under 3 sentences. Only return the email body text.`;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text().trim();
        }, getFallback);
    }

    async classifyIntent(reply) {
        const getFallback = () => {
            const lower = reply.toLowerCase();
            if (lower.includes('yes') || lower.includes('interested')) return 'interested';
            if (lower.includes('later') || lower.includes('busy')) return 'busy';
            if (lower.includes('no') || lower.includes('stop')) return 'not_interested';
            return 'neutral';
        };

        if (!this.isEnabled) return getFallback();

        return this.withRetry(async () => {
            const prompt = `Classify the intent of this candidate's reply: "${reply}".
            Choose exactly one from: [interested, busy, not_interested, neutral].
            Return only the word.`;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const intent = response.text().trim().toLowerCase();
            
            const validIntents = ['interested', 'busy', 'not_interested', 'neutral'];
            return validIntents.includes(intent) ? intent : 'neutral';
        }, getFallback);
    }

    /**
     * Generic content generation with simulation fallback
     */
    async generateResponse(prompt) {
        const getFallback = () => "Hi! Thanks for your message. I'd love to discuss this further. When are you available for a quick call?";

        if (!this.isEnabled) {
            logger.info('[AIService] Simulation: Generating generic response');
            return getFallback();
        }

        return this.withRetry(async () => {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text().trim();
        }, getFallback);
    }

    async withRetry(fn, fallbackFn, retries = 3) {
        let lastError;
        for (let i = 0; i < retries; i++) {
            try {
                return await fn();
            } catch (err) {
                lastError = err;
                const isRateLimit = err.message.includes('429') || err.message.includes('Quota');
                
                if (isRateLimit && i === retries - 1 && fallbackFn) {
                    logger.warn(`[AIService] Rate limit exceeded. Falling back to template.`);
                    return fallbackFn();
                }

                const delay = isRateLimit ? (Math.pow(2, i) * 2000) : 1000;
                logger.warn(`[AIService] Attempt ${i + 1} failed: ${err.message}. Retrying in ${delay}ms...`);
                await new Promise(r => setTimeout(r, delay));
            }
        }
        throw lastError;
    }
}

module.exports = new AIService();
