import sendEmail from "../services/email.js"
import sendSms from "../services/sms.js";
import OTPModel from "../models/verificationModel.js"
import { generateOTP, hashOTP } from "../utils/otpUtils.js";
import { normalizePhoneNumber } from "../utils/phoneUtils.js";
import UserModel from "../models/userModel.js";
import { devLog } from "../loger/devloger.js";
import bcrypt from "bcryptjs";

export const sendEmailOtp = async (req, res) => {
    try {
        const userId = req.user.sub;

        const user = await UserModel.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.isEmailVerified) {
            return res.status(400).json({
                success: false,
                message: "Email is already verified"
            });
        }

        const otp = generateOTP();


        await OTPModel.findOneAndUpdate(
            {
                userId: user._id,
                channel: "email",
                purpose: "email-verification"
            },
            {
                $set: {
                    otpHash: hashOTP(otp),
                    target: user.email,
                    expiresAt: new Date(Date.now() + 5 * 60 * 1000),
                    attempts: 0
                }
            },
            { upsert: true, new: true }
        );

        await sendEmail({
            to: user.email,
            subject: "FixIt - Email Verification OTP",
            html: `
        <div>
            <h2>Email Verification</h2>
            <p>Your FixIt verification OTP is:</p>
            <h1>${otp}</h1>
            <p>This OTP expires in 5 minutes.</p>
            <p>Do not share this OTP with anyone.</p>
        </div>
    `
        });

        return res.status(200).json({
            success: true,
            message: "OTP sent successfully"
        })
    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Failed to send verification OTP"
        });
    }
}

export const verifyEmailOtp = async (req, res) => {
    try {
        const userId = req.user.sub;
        const { otp } = req.body;


        if (!otp || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid 6-digit OTP"
            });
        }

        const user = await UserModel.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.isEmailVerified) {
            return res.status(400).json({
                success: false,
                message: "Email is already verified"
            });
        }

        const otpRecord = await OTPModel.findOne({
            userId: user._id,
            channel: "email",
            purpose: "email-verification"
        });

        if (!otpRecord) {
            return res.status(400).json({
                success: false,
                message: "OTP not found. Please request a new OTP"
            });
        }


        if (otpRecord.expiresAt <= new Date()) {
            await OTPModel.deleteOne({ _id: otpRecord._id });

            return res.status(400).json({
                success: false,
                message: "OTP has expired. Please request a new OTP"
            });
        }


        if (otpRecord.attempts >= 5) {
            await OTPModel.deleteOne({ _id: otpRecord._id });

            return res.status(429).json({
                success: false,
                message: "Maximum OTP attempts exceeded. Please request a new OTP"
            });
        }


        if (hashOTP(otp) !== otpRecord.otpHash) {

            await OTPModel.updateOne(
                { _id: otpRecord._id },
                { $inc: { attempts: 1 } }
            );

            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }


        user.isEmailVerified = true;
        await user.save();


        await OTPModel.deleteOne({ _id: otpRecord._id });

        return res.status(200).json({
            success: true,
            message: "Email verified successfully"
        });

    } catch (error) {
        console.error("Verify Email OTP Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to verify email OTP"
        });
    }
};

export const sendPasswordResetOtp = async (req, res) => {
    try {
        const email = req.body.email;
        const user = await UserModel.findOne({ email });

        if (!user) {
            return res.status(200).json({
                success: true,
                message: "If an account exists for that email, a reset code has been sent."
            });
        }

        const otp = generateOTP();

        await OTPModel.findOneAndUpdate(
            {
                userId: user._id,
                channel: "email",
                purpose: "password_reset"
            },
            {
                $set: {
                    otpHash: hashOTP(otp),
                    target: user.email,
                    expiresAt: new Date(Date.now() + 5 * 60 * 1000),
                    attempts: 0,
                    consumedAt: null
                }
            },
            { upsert: true, new: true }
        );

        await sendEmail({
            to: user.email,
            subject: "FixIt - Password Reset Code",
            html: `
                <div>
                    <h2>Password Reset</h2>
                    <p>Your FixIt password reset code is:</p>
                    <h1>${otp}</h1>
                    <p>This code expires in 5 minutes. Do not share it with anyone.</p>
                </div>
            `
        });

        return res.status(200).json({
            success: true,
            message: "If an account exists for that email, a reset code has been sent."
        });
    } catch (error) {
        devLog("Send Password Reset OTP Error: ", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to send a password reset code right now. Please try again."
        });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { email, otp, password } = req.body;
        const user = await UserModel.findOne({ email }).select("+password");

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset code. Request a new code and try again."
            });
        }

        const otpRecord = await OTPModel.findOne({
            userId: user._id,
            channel: "email",
            purpose: "password_reset"
        });

        if (!otpRecord || otpRecord.expiresAt <= new Date()) {
            if (otpRecord) await OTPModel.deleteOne({ _id: otpRecord._id });
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset code. Request a new code and try again."
            });
        }

        if (otpRecord.attempts >= 5) {
            await OTPModel.deleteOne({ _id: otpRecord._id });
            return res.status(429).json({
                success: false,
                message: "Too many incorrect attempts. Request a new reset code."
            });
        }

        if (hashOTP(otp) !== otpRecord.otpHash) {
            await OTPModel.updateOne(
                { _id: otpRecord._id },
                { $inc: { attempts: 1 } }
            );
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset code. Request a new code and try again."
            });
        }

        user.password = await bcrypt.hash(password, 12);
        await user.save();
        await OTPModel.deleteOne({ _id: otpRecord._id });

        return res.status(200).json({
            success: true,
            message: "Password reset successfully."
        });
    } catch (error) {
        devLog("Reset Password Error: ", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to reset your password right now. Please try again."
        });
    }
};
