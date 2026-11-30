import sendEmail from "../services/email.js"
import OTPModel from "../models/verificationModel.js"
import { generateOTP, hashOTP } from "../utils/otpUtils.js";
import UserModel from "../models/userModel.js";
import { devLog } from "../loger/devloger.js";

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
