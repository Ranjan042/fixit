import { Router } from "express";
import { identifyForVerification } from "../middlewares/authMiddleware.js";
import {
    sendEmailOtp,
    verifyEmailOtp,
    sendPhoneOtp,
    verifyPhoneOtp,
} from "../controllers/verificationController.js";

const verificationRouter = Router();

verificationRouter.post("/email/send-otp", identifyForVerification, sendEmailOtp);

verificationRouter.post("/email/verify-otp", identifyForVerification, verifyEmailOtp);

verificationRouter.post("/phone/send-otp", identifyForVerification, sendPhoneOtp);

verificationRouter.post("/phone/verify-otp", identifyForVerification, verifyPhoneOtp);

export default verificationRouter;