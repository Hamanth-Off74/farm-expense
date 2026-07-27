const twilio = require('twilio');

/**
 * Sends an SMS reminder using Twilio communication API.
 * @param {string} to - The recipient's phone number.
 * @param {string} body - The SMS content.
 * @returns {Promise<boolean>} - True if sent successfully, false otherwise.
 */
const sendSMS = async (to, body) => {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    console.warn('⚠️ Twilio credentials not configured in .env. SMS notification skipped.');
    return false;
  }

  try {
    const client = twilio(accountSid, authToken);
    const message = await client.messages.create({
      body: body,
      from: fromNumber,
      to: to
    });
    console.log(`✅ SMS sent successfully to ${to}. SID: ${message.sid}`);
    return true;
  } catch (err) {
    console.error(`❌ Failed to send SMS via Twilio to ${to}:`, err.message);
    return false;
  }
};

module.exports = { sendSMS };
