import { asyncHandler } from "../utils/asyncHandler.js";
import {
    sendVerificationOtp,
    verifyVerificationOtp,
} from "../services/verificationService.js";
import { devLog } from "../loger/devloger.js";

export const sendEmailOtp = asyncHandler(async (req, res) => {
    await sendVerificationOtp(req.user.sub, "email");

    return res.status(200).json({
        success: true,
        message: "OTP sent successfully",
    });
});

export const verifyEmailOtp = asyncHandler(async (req, res) => {
    await verifyVerificationOtp(req.user.sub, "email", req.body?.otp);

    return res.status(200).json({
        success: true,
        message: "Email verified successfully",
    });
});

export const sendPhoneOtp = asyncHandler(async (req, res) => {
    devLog(req.body)
    await sendVerificationOtp(req.user.sub, "phone", req.body?.phone);

    return res.status(200).json({
        success: true,
        message: "OTP sent successfully",
    });
});

export const verifyPhoneOtp = asyncHandler(async (req, res) => {
    const { phone } = await verifyVerificationOtp(
        req.user.sub,
        "phone",
        req.body?.otp
    );

    return res.status(200).json({
        success: true,
        message: "Phone verified successfully",
        phone,
    });
});
