import { verifyAccessToken } from "../utils/tokenUtils.js";
import { devLog } from "../loger/devloger.js";
import sessionModel from "../models/sessionModel.js";
import UserModel from "../models/userModel.js";
import CustomerProfileModel from "../models/customerProfile.js";
import ProviderProfileModel from "../models/providerProfileModel.js";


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

        if (!result.success || result.decoded.scope === "verification" || !result.decoded.sid) {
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

/**
 * Allows either a full session accessToken (existing customer flow)
 * or a short-lived verification-scoped token (issued on register / VERIFICATION_REQUIRED login).
 */
export const identifyForVerification = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: Token missing",
            });
        }

        const result = verifyAccessToken(token);
        if (!result.success) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token",
            });
        }

        if (result.decoded.scope === "verification") {
            req.user = result.decoded;
            return next();
        }

        return identifyUser(req, res, next);
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Authentication failed",
        });
    }
};

export const authorizeVerifiedUser = async (req, res, next) => {
    try {
        const userId = req.user.sub;

        const user = await UserModel.findById(userId).select(
            "isEmailVerified isPhoneVerified isActive role"
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account has been suspended or blocked.",
            });
        }

        if (!user.isEmailVerified || !user.isPhoneVerified) {
            return res.status(403).json({
                success: false,
                code: "VERIFICATION_REQUIRED",
                message: "User is not verified. Please verify your email and phone number.",
            });
        }

        req.authUser = user;
        next();
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const authorizeRoles = (...allowedRoles) => {
    return async (req, res, next) => {
        try {
            const user =
                req.authUser ||
                (await UserModel.findById(req.user.sub).select("role isActive"));

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found",
                });
            }

            if (!user.isActive) {
                return res.status(403).json({
                    success: false,
                    message: "Your account has been suspended or blocked.",
                });
            }

            if (!allowedRoles.includes(user.role)) {
                return res.status(403).json({
                    success: false,
                    code: "FORBIDDEN_ROLE",
                    message: "You do not have permission to access this resource.",
                });
            }

            req.authUser = user;
            next();
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    };
};

export const authorizeCompletedProfile = async (req, res, next) => {
    try {
        const userId = req.user.sub;
        const role = req.authUser?.role;

        const ProfileModel =
            role === "provider" ? ProviderProfileModel : CustomerProfileModel;

        const profile = await ProfileModel.findOne({ userId });

        if (!profile) {
            return res.status(403).json({
                success: false,
                message: "Please complete your profile first.",
            });
        }

        req.userProfile = profile;
        req.userProfileModel = ProfileModel;
        next();
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};