import transporter from "./transporter.js";
import config from "../config/config.js";

const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: `"FixIt" <${config.GOOGLE_EMAIL_USER}>`, // sender address
      to,
      subject,
      html,
    });

    console.log('Message sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

export const sendPhoneVerificationEmail = async (to, body) => {
  const subject = "FixIt - Phone Verification OTP";
  const html = `
    <div>
      <h2>Phone Verification</h2>
      <p>Your FixIt verification OTP is:</p>
      <h1>${body}</h1>
      <p>This OTP expires in 5 minutes.</p>
      <p>Do not share this OTP with anyone.</p>
    </div>
  `;

  return await sendEmail({ to, subject, html });
};

export default sendEmail