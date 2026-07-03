import nodemailer from 'nodemailer';

let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    console.log('[SMTP] Creating transporter...');
    console.log('[SMTP] Host:', process.env.SMTP_HOST);
    console.log('[SMTP] Port:', process.env.SMTP_PORT);
    console.log('[SMTP] User:', process.env.SMTP_USER);
    console.log('[SMTP] Pass:', process.env.SMTP_PASS ? '****' + process.env.SMTP_PASS.slice(-4) : 'NOT SET');

    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT, 10) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false,
      },
      defaults: {
        from: `"MindSpace AI" <${process.env.SMTP_USER}>`,
        headers: {
          'X-Mailer': 'MindSpace-AI',
          'X-Priority': '3',
          'List-Unsubscribe': `<mailto:${process.env.SMTP_USER}?subject=unsubscribe>`,
        },
      },
    });
  }
  return transporter;
};

export const verifySMTP = async () => {
  try {
    const t = getTransporter();
    await t.verify();
    console.log('[SMTP] ✅ SMTP connection verified successfully');
    return true;
  } catch (error) {
    console.error('[SMTP] ❌ SMTP connection verification FAILED:');
    console.error('[SMTP] Error code:', error.code);
    console.error('[SMTP] Error message:', error.message);
    if (error.response) {
      console.error('[SMTP] SMTP response:', error.response);
    }
    return false;
  }
};

export default getTransporter;
