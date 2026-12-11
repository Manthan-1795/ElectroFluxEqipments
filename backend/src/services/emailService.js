import transporter from '../config/mailer.js';
import env from '../config/env.js';

export const sendNotificationEmail = async ({ to = env.smtp.salesNotifyEmail, subject, html }) => {
  if (!transporter || !to) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  const info = await transporter.sendMail({
    from: env.smtp.from,
    to,
    subject,
    html,
  });

  return { sent: true, messageId: info.messageId };
};
