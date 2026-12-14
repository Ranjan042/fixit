import sendEmail from "./email.js";
import sendSms from "./sms.js";
import OTPModel from "../models/verificationModel.js";
import UserModel from "../models/userModel.js";
import { generateOTP, hashOTP } from "../utils/otpUtils.js";
import { normalizePhoneNumber } from "../utils/phoneUtils.js";
import { ApiError } from "../utils/ApiError.js";
import config from "../config/config.js";

const OTP_EXPIRY_MS = 5 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const CHANNEL_CONFIG = {
    email: {
        purpose: "email_verification",
        verifiedField: "isEmailVerified",
        alreadyVerifiedMsg: "Email is already verified",
    },
    phone: {
        purpose: "phone_verification",
        verifiedField: "isPhoneVerified",
        alreadyVerifiedMsg: "Phone number is already verified",
    },
};

export const sendVerificationOtp = async (userId, channel, rawPhone = null) => {
    const cfg = CHANNEL_CONFIG[channel];
    const user = await UserModel.findById(userId);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (user[cfg.verifiedField]) {
        throw new ApiError(400, cfg.alreadyVerifiedMsg);
    }

    let target = user.email;
    if (channel === "phone") {
        const phoneInput = rawPhone || user.phone;
        if (!phoneInput) {
            throw new ApiError(400, "Phone number is required");
        }
        if(!config.NODE_ENV==="development"){
            target = normalizePhoneNumber(phoneInput);
        }
        if (!target) {
            throw new ApiError(400, "Please provide a valid phone number");
        }
    }

    const otp = generateOTP();

    await OTPModel.findOneAndUpdate(
        {
            userId: user._id,
            channel,
            purpose: cfg.purpose,
        },
        {
            $set: {
                otpHash: hashOTP(otp),
                target,
                expiresAt: new Date(Date.now() + OTP_EXPIRY_MS),
                attempts: 0,
            },
        },
        { upsert: true, new: true }
    );

    if (channel === "email") {
        await sendEmail({
            to: target,
            subject: "FixIt - Email Verification OTP",
            html: `
        <div>
            <h2>Email Verification</h2>
            <p>Your FixIt verification OTP is:</p>
            <h1>${otp}</h1>
            <p>This OTP expires in 5 minutes.</p>
            <p>Do not share this OTP with anyone.</p>
        </div>
    `,
        });
    } else {
        await sendSms({
            to: target,
            body: otp,
        });
    }
};

export const verifyVerificationOtp = async (userId, channel, otp) => {
    if (!otp || !/^\d{6}$/.test(otp)) {
        throw new ApiError(400, "Please provide a valid 6-digit OTP");
    }

    const cfg = CHANNEL_CONFIG[channel];
    const user = await UserModel.findById(userId);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (user[cfg.verifiedField]) {
        throw new ApiError(400, cfg.alreadyVerifiedMsg);
    }

    const otpRecord = await OTPModel.findOne({
        userId: user._id,
        channel,
        purpose: cfg.purpose,
    });

    if (!otpRecord) {
        throw new ApiError(400, "OTP not found. Please request a new OTP");
    }

    if (otpRecord.expiresAt <= new Date()) {
        await OTPModel.deleteOne({ _id: otpRecord._id });
        throw new ApiError(400, "OTP has expired. Please request a new OTP");
    }

    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
        await OTPModel.deleteOne({ _id: otpRecord._id });
        throw new ApiError(429, "Maximum OTP attempts exceeded. Please request a new OTP");
    }

    if (hashOTP(otp) !== otpRecord.otpHash) {
        await OTPModel.updateOne({ _id: otpRecord._id }, { $inc: { attempts: 1 } });
        throw new ApiError(400, "Invalid OTP");
    }

    user[cfg.verifiedField] = true;
    if (channel === "phone") {
        user.phone = otpRecord.target;
    }
    await user.save();

    await OTPModel.deleteOne({ _id: otpRecord._id });

    return channel === "phone" ? { phone: user.phone } : {};
};
