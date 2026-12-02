import twilio from "twilio";
import config from "../config/config.js";
import {sendPhoneVerificationEmail} from "./email.js";

let twilioClient = null;


const getTwilioClient = () => {
    if (twilioClient) return twilioClient;

    if (!config.TWILIO_ACCOUNT_SID || !config.TWILIO_AUTH_TOKEN || !config.TWILIO_PHONE_NUMBER) {
        throw new Error("Twilio credentials (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER) are missing");
    }

    twilioClient = twilio(config.TWILIO_ACCOUNT_SID, config.TWILIO_AUTH_TOKEN);
    return twilioClient;
};

/**
 * Send an SMS message.
 * In production: sends via Twilio.
 * In development / non-production: logs the message to console.
 */
const sendSms = async ({ to, body }) => {
    if (config.NODE_ENV !== "production") {
        console.log(`[DEV SMS] To: ${to} | Message: ${body}`);
        await sendPhoneVerificationEmail(to, body); 
        
        return { sid: "dev-console-sms", to, body };
    }

    try {
        const client = getTwilioClient();
        const message = await client.messages.create({
            body,
            from: config.TWILIO_PHONE_NUMBER,
            to,
        });

        console.log("SMS sent:", message.sid);
        return message;
    } catch (error) {
        console.error("Error sending SMS:", error);
        throw error;
    }
};

export default sendSms;
