const nodemailer = require('nodemailer');
const logger = require('../utils/logger');
const configService = require('./config.service');
const Recruiter = require('../models/recruiter.model');
const Encryption = require('../utils/encryption');

class EmailService {
    async getTransporter(recruiter = null) {
        let host, user, pass, port;

        if (recruiter && recruiter.smtpPassword) {
            host = 'smtp.gmail.com'; 
            user = recruiter.email;
            pass = Encryption.decrypt(recruiter.smtpPassword);
            port = 465;
        } else {
            host = await configService.get('SMTP_HOST');
            user = await configService.get('SMTP_USER');
            pass = await configService.get('SMTP_PASS');
            port = await configService.get('SMTP_PORT') || 587;
        }

        if (!host || !user || !pass) return null;

        return nodemailer.createTransport({
            host,
            port: parseInt(port),
            secure: parseInt(port) === 465,
            auth: { user, pass }
        });
    }

    async sendEmail({ to, subject, text, html, recruiterId = null }) {
        let recruiter = null;
        if (recruiterId) {
            recruiter = await Recruiter.findById(recruiterId);
        }

        const transporter = await this.getTransporter(recruiter);
        const fromEmail = recruiter ? recruiter.email : await configService.get('SMTP_USER');
        const recruiterName = recruiter ? recruiter.name : (await configService.get('RECRUITER_NAME') || 'Candidate Agent');

        // Only simulate if NO configuration is available at all
        if (!transporter) {
            if (recruiter || (await configService.get('SMTP_HOST'))) {
                const target = recruiter ? `recruiter ${recruiter.email}` : 'global config';
                throw new Error(`SMTP configuration found for ${target} but failed to initialize. Please check credentials.`);
            }
            logger.info(`[SIMULATION] No SMTP config. Simulating email to: ${to} | Subject: ${subject}`);
            return { messageId: 'simulated-id' };
        }

        try {
            const info = await transporter.sendMail({
                from: `"${recruiterName}" <${fromEmail}>`,
                to,
                subject,
                text,
                html: html || text.replace(/\n/g, '<br>'),
            });

            logger.info(`[EmailService] Email sent to ${to}: ${info.messageId}`);
            return info;
        } catch (error) {
            logger.error(`[EmailService] Error sending email to ${to}: ${error.message}`);
            throw error;
        }
    }

    async sendFollowUp(candidate, message) {
        const subject = `Following up regarding your application - ${candidate.name}`;
        return this.sendEmail({
            to: candidate.email,
            subject,
            text: message,
            recruiterId: candidate.ownedBy
        });
    }
}

module.exports = new EmailService();
