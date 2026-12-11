import { verifyAccessToken } from "../utils/tokenUtils.js";
import { devLog } from "../loger/devloger.js";
import sessionModel from "../models/sessionModel.js";
import UserModel from "../models/userModel.js";
import CustomerProfileModel from "../models/customerProfile.js";


export const identifyUser = async (req, res, next) => {
    
    try {
        const accessToken = req.headers.authorization?.split(" ")[1];

        if (!accessToken) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: Access token missing"
            })
        }

        const result = verifyAccessToken(accessToken);

        devLog("Result: ", result)

        if (!result.success) {
            return res.status(401).json({
                success: false,
                message: "Invalid access token"
            })
        }

        const activeSession = await sessionModel.findOne({
            _id: result.decoded.sid,
            userId: result.decoded.sub,
            revokedAt: null,
            expiresAt: { $gt: new Date() }
        })


        if (!activeSession) {
            return res.status(401).json({
                success: false,
                message: "Session expired or revoked"
            });
        }

        req.user = result.decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Authentication failed"
        });
    }
}

export const authorizeVerifiedUser =async  (req,res,next) => {
    const userId = req.user.sub;

    const user = await UserModel.findById(userId).select("isEmailVerified isPhoneVerified");

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        });
    }

    if (!user.isEmailVerified || !user.isPhoneVerified) {
        return res.status(403).json({
            success: false,
            message: "User is not verified. Please verify your email and phone number."
        });
    }

    next();

}

export const authorizeCompletedProfile = async (req, res, next) => {
    try {
        const userId = req.user.sub;

        const profile = await CustomerProfileModel.findOne({ userId });

        if (!profile) {
            return res.status(403).json({
                success: false,
                message: "Please complete your profile first."
            });
        }

        next();

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};