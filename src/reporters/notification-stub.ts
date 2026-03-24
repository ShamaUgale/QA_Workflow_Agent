import { logger } from '../utils/logger.js';

/**
 * NotificationStub — Placeholder for Slack/Email notification integrations.
 * Logs notification events; replace with real implementations when ready.
 */
export interface NotificationPayload {
    channel: 'slack' | 'email';
    subject: string;
    body: string;
    recipients?: string[];
}

export class NotificationService {
    async send(payload: NotificationPayload): Promise<void> {
        logger.info(`📣 [Notification Stub] Would send ${payload.channel} notification:`);
        logger.info(`   Subject: ${payload.subject}`);
        logger.info(`   Recipients: ${payload.recipients?.join(', ') || 'default'}`);
        logger.debug(`   Body: ${payload.body.substring(0, 200)}...`);

        // TODO: Implement real notification integrations
        // Slack: Use Slack Web API / Incoming Webhooks
        // Email: Use SendGrid / AWS SES / Nodemailer
    }
}
