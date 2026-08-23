const nodemailer = require('nodemailer');

async function sendEmail({ to, subject, htmlMessage }) {
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log(`[EMAIL LOG] To: ${to}`);
    console.log(`[EMAIL LOG] Subject: ${subject}`);
    console.log(`[EMAIL LOG] Message: ${htmlMessage}`);
    return true;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT || 587),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject,
    html: htmlMessage,
  });

  return true;
}

module.exports = { sendEmail };
