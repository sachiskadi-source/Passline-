const nodemailer = require("nodemailer");

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
}

function getOtpExpiry(minutes = 10) {
  return new Date(Date.now() + minutes * 60 * 1000);
}

/**
 * Sends the OTP by email if SMTP is configured, otherwise logs it to the
 * console so the flow keeps working end-to-end in local/dev environments.
 */
async function sendOtpEmail(toEmail, otp) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.log(`[OTP] (SMTP not configured — dev mode) ${toEmail} -> ${otp}`);
    return { delivered: false, devOtp: otp };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || "Passline <no-reply@passline.app>",
    to: toEmail,
    subject: "Your Passline verification code",
    text: `Your verification code is ${otp}. It expires in 10 minutes.`,
    html: `<p>Your Passline verification code is:</p><h2 style="letter-spacing:4px">${otp}</h2><p>It expires in 10 minutes.</p>`,
  });

  return { delivered: true };
}

module.exports = { generateOtp, getOtpExpiry, sendOtpEmail };
