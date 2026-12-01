import dotenv from "dotenv";
dotenv.config();

const MONGO_URI = process.env.MONGO_URI;
const PORT = process.env.PORT || 3000;
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
const ACCESS_TOKEN_EXPIRY = process.env.ACCESS_TOKEN_EXPIRY;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET
const REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY
const NODE_ENV = process.env.NODE_ENV
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173"
const GOOGLE_EMAIL_USER = process.env.GOOGLE_EMAIL_USER
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET
const GOOGLE_REFRESH_TOKEN = process.env.GOOGLE_REFRESH_TOKEN
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER

if (!MONGO_URI) throw new Error("MONGO_URI is missing")
if (!ACCESS_TOKEN_SECRET) throw new Error("ACCESS_TOKEN_SECRET is missing")
if (!ACCESS_TOKEN_EXPIRY) throw new Error("ACCESS_TOKEN_EXPIRY is missing")
if (!REFRESH_TOKEN_SECRET) throw new Error("REFRESH_TOKEN_SECRET is missing")
if (!REFRESH_TOKEN_EXPIRY) throw new Error("REFRESH_TOKEN_EXPIRY is missing")


const config = {
    MONGO_URI,
    PORT,
    ACCESS_TOKEN_EXPIRY,
    ACCESS_TOKEN_SECRET,
    REFRESH_TOKEN_EXPIRY,
    REFRESH_TOKEN_SECRET,
    NODE_ENV,
    CLIENT_URL,
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GOOGLE_EMAIL_USER,
    GOOGLE_REFRESH_TOKEN,
    TWILIO_ACCOUNT_SID,
    TWILIO_AUTH_TOKEN,
    TWILIO_PHONE_NUMBER
};

export default config;