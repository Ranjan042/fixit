import { Router } from "express";
import { identifyUser } from "../middlewares/authMiddleware.js";
import {
    sendEmailOtp,
    verifyEmailOtp,
    sendPhoneOtp,
    verifyPhoneOtp,
} from "../controllers/verificationController.js";

const verificationRouter = Router();


verificationRouter.post("/email/send-otp", identifyUser, sendEmailOtp)

verificationRouter.post("/email/verify-otp", identifyUser, verifyEmailOtp)

verificationRouter.post("/phone/send-otp", identifyUser, sendPhoneOtp)

verificationRouter.post("/phone/verify-otp", identifyUser, verifyPhoneOtp)

export default verificationRouter