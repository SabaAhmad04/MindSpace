import getTransporter from '../config/nodemailer.js';

const SENDER_NAME = 'MindSpace AI';
const SENDER_EMAIL = process.env.SMTP_USER;
const SUPPORT_EMAIL = process.env.SMTP_USER;

const buildBaseTemplate = ({ heading, content, footerNote }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
</head>
<body style="margin:0;padding:0;background-color:#f4f4f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f7;">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.06);">
          <!-- Header -->
          <tr>
            <td style="padding:32px 40px 24px;text-align:center;border-bottom:1px solid #f0f0f0;">
              <h1 style="margin:0;font-size:24px;font-weight:700;color:#1a1a2e;">MindSpace AI</h1>
            </td>
          </tr>
          <!-- Content -->
          <tr>
            <td style="padding:32px 40px;">
              ${content}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:24px 40px 32px;border-top:1px solid #f0f0f0;">
              <p style="margin:0 0 8px;font-size:13px;color:#999999;text-align:center;">
                ${footerNote || 'Your account security is important to us.'}
              </p>
              <p style="margin:0;font-size:12px;color:#cccccc;text-align:center;">
                &copy; ${new Date().getFullYear()} MindSpace AI. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

const buildOTPContent = ({ name, otp, type }) => {
  const isPasswordReset = type === 'password-reset';
  const title = isPasswordReset ? 'Password Reset Code' : 'Verification Code';
  const description = isPasswordReset
    ? `Hi ${name}, we received a request to reset your password. Use the code below to proceed.`
    : `Hi ${name}, thank you for signing up for MindSpace AI. Use the code below to verify your email address.`;

  return `
    <h2 style="margin:0 0 16px;font-size:20px;font-weight:600;color:#1a1a2e;">${title}</h2>
    <p style="margin:0 0 24px;font-size:15px;color:#555555;line-height:1.6;">${description}</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center" style="padding:8px 0 24px;">
          <div style="background-color:#f8f7ff;border:2px solid #e0ddff;border-radius:12px;padding:20px 32px;display:inline-block;">
            <span style="font-size:32px;font-weight:700;color:#8b5cf6;letter-spacing:8px;font-family:'Courier New',monospace;">${otp}</span>
          </div>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 8px;font-size:14px;color:#888888;text-align:center;">This code expires in <strong style="color:#555555;">10 minutes</strong>.</p>
    <p style="margin:16px 0 0;font-size:13px;color:#999999;line-height:1.5;">
      If you didn't ${isPasswordReset ? 'request a password reset' : 'create an account'}, you can safely ignore this email. No changes will be made to your account.
    </p>`;
};

const buildWelcomeContent = ({ name }) => `
  <h2 style="margin:0 0 16px;font-size:20px;font-weight:600;color:#1a1a2e;">Welcome to MindSpace AI!</h2>
  <p style="margin:0 0 16px;font-size:15px;color:#555555;line-height:1.6;">
    Hi ${name},
  </p>
  <p style="margin:0 0 16px;font-size:15px;color:#555555;line-height:1.6;">
    We're excited to have you on board. Start your wellness journey today with these features:
  </p>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;">
    <tr>
      <td style="padding:6px 0;font-size:14px;color:#555555;">
        <span style="color:#8b5cf6;font-weight:600;">Journal</span> &mdash; Write daily entries to track your thoughts
      </td>
    </tr>
    <tr>
      <td style="padding:6px 0;font-size:14px;color:#555555;">
        <span style="color:#8b5cf6;font-weight:600;">Mood Tracker</span> &mdash; Log and visualize your emotions
      </td>
    </tr>
    <tr>
      <td style="padding:6px 0;font-size:14px;color:#555555;">
        <span style="color:#8b5cf6;font-weight:600;">AI Insights</span> &mdash; Get personalized wellness recommendations
      </td>
    </tr>
    <tr>
      <td style="padding:6px 0;font-size:14px;color:#555555;">
        <span style="color:#8b5cf6;font-weight:600;">Habit Tracker</span> &mdash; Build healthy daily routines
      </td>
    </tr>
  </table>
  <p style="margin:0;font-size:14px;color:#555555;line-height:1.6;">
    Start by writing your first journal entry!
  </p>`;

const buildPlainTextOTP = ({ name, otp, type }) => {
  const isPasswordReset = type === 'password-reset';
  const title = isPasswordReset ? 'Password Reset Code' : 'Verification Code';
  const description = isPasswordReset
    ? `Hi ${name}, we received a request to reset your password. Use the code below to proceed.`
    : `Hi ${name}, thank you for signing up for MindSpace AI. Use the code below to verify your email address.`;

  return `
${title}
${'='.repeat(title.length)}

${description}

Your code: ${otp}

This code expires in 10 minutes.

If you didn't ${isPasswordReset ? 'request a password reset' : 'create an account'}, you can safely ignore this email. No changes will be made to your account.

Your account security is important to us.

---
MindSpace AI
Support: ${SUPPORT_EMAIL}
`.trim();
};

const buildPlainTextWelcome = ({ name }) => `
Welcome to MindSpace AI!
${'='.repeat(26)}

Hi ${name},

We're excited to have you on board. Start your wellness journey today with these features:

- Journal: Write daily entries to track your thoughts
- Mood Tracker: Log and visualize your emotions
- AI Insights: Get personalized wellness recommendations
- Habit Tracker: Build healthy daily routines

Start by writing your first journal entry!

---
MindSpace AI
Support: ${SUPPORT_EMAIL}
`.trim();

export const sendEmail = async ({ to, subject, html, text, replyTo, headers }) => {
  try {
    const transporter = getTransporter();
    console.log(`[EMAIL] Sending email to: ${to}`);
    console.log(`[EMAIL] Subject: ${subject}`);

    const mailOptions = {
      from: `"${SENDER_NAME}" <${SENDER_EMAIL}>`,
      to,
      subject,
      html,
      text,
      replyTo: replyTo || SENDER_EMAIL,
      headers: {
        'X-Mailer': 'MindSpace-AI',
        'X-Priority': '3',
        'List-Unsubscribe': `<mailto:${SENDER_EMAIL}?subject=unsubscribe>`,
        ...headers,
      },
    };

    const info = await transporter.sendMail(mailOptions);

    console.log(`[EMAIL] ✅ Email sent successfully to ${to}`);
    console.log(`[EMAIL] Message ID: ${info.messageId}`);
    console.log(`[EMAIL] Response: ${info.response}`);
    return info;
  } catch (error) {
    console.error(`[EMAIL] ❌ Failed to send email to ${to}`);
    console.error(`[EMAIL] Error code: ${error.code}`);
    console.error(`[EMAIL] Error message: ${error.message}`);
    if (error.response) {
      console.error(`[EMAIL] SMTP response: ${error.response}`);
    }
    if (error.command) {
      console.error(`[EMAIL] SMTP command: ${error.command}`);
    }
    throw error;
  }
};

export const sendWelcomeEmail = async (email, name) => {
  const html = buildBaseTemplate({
    heading: 'Welcome to MindSpace AI',
    content: buildWelcomeContent({ name }),
    footerNote: 'Your account security is important to us.',
  });
  const text = buildPlainTextWelcome({ name });

  return sendEmail({
    to: email,
    subject: 'Welcome to MindSpace AI',
    html,
    text,
  });
};

export const sendOTPEmail = async (email, name, otp) => {
  const html = buildBaseTemplate({
    heading: 'Verification Code',
    content: buildOTPContent({ name, otp, type: 'email-verification' }),
    footerNote: 'Your account security is important to us.',
  });
  const text = buildPlainTextOTP({ name, otp, type: 'email-verification' });

  return sendEmail({
    to: email,
    subject: 'Your MindSpace AI verification code',
    html,
    text,
  });
};

export const sendPasswordResetOTPEmail = async (email, name, otp) => {
  const html = buildBaseTemplate({
    heading: 'Password Reset Code',
    content: buildOTPContent({ name, otp, type: 'password-reset' }),
    footerNote: 'Your account security is important to us.',
  });
  const text = buildPlainTextOTP({ name, otp, type: 'password-reset' });

  return sendEmail({
    to: email,
    subject: 'Your MindSpace AI password reset code',
    html,
    text,
  });
};

export const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
  const html = buildBaseTemplate({
    heading: 'Reset Your Password',
    content: `
      <p style="margin:0 0 16px;font-size:15px;color:#555555;line-height:1.6;">
        We received a request to reset your password. Click the button below to set a new password.
      </p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td align="center" style="padding:8px 0 24px;">
            <a href="${resetUrl}" style="display:inline-block;padding:14px 32px;background-color:#8b5cf6;color:#ffffff;text-decoration:none;border-radius:8px;font-size:15px;font-weight:600;">Reset Password</a>
          </td>
        </tr>
      </table>
      <p style="margin:0;font-size:13px;color:#999999;line-height:1.5;">
        This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.
      </p>
    `,
    footerNote: 'Your account security is important to us.',
  });
  const text = `
Reset Your Password
${'='.repeat(18)}

We received a request to reset your password. Visit the link below to set a new password:

${resetUrl}

This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.

Your account security is important to us.

---
MindSpace AI
Support: ${SUPPORT_EMAIL}
`.trim();

  return sendEmail({
    to: email,
    subject: 'Reset your MindSpace AI password',
    html,
    text,
  });
};
