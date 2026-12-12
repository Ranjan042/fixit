import { Router } from "express";
import { identifyUser } from "../middlewares/authMiddleware.js";
import {
    resetPassword,
    sendEmailOtp,
    sendPasswordResetOtp,
    verifyEmailOtp
} from "../controllers/verificationController.js";
import {
    validateForgotPassword,
    validateResetPassword
} from "../validators/authValidator.js";

const verificationRouter = Router();


verificationRouter.post("/email/send-otp", identifyUser, sendEmailOtp)

verificationRouter.post("/email/verify-otp", identifyUser, verifyEmailOtp)

verificationRouter.post("/password-reset/send-otp", validateForgotPassword, sendPasswordResetOtp)

verificationRouter.post("/password-reset/confirm", validateResetPassword, resetPassword)

export default verificationRouter