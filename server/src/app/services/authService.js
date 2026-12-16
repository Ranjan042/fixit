import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import UserModel from "../models/userModel.js";
import sessionModel from "../models/sessionModel.js";
import config from "../config/config.js";
import { ApiError } from "../utils/ApiError.js";
import {
    generateAccessToken,
    generateRefreshToken,
    generateVerificationToken,
    hashToken,
    verifyRefreshToken,
} from "../utils/tokenUtils.js";


const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const REFRESH_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: SEVEN_DAYS_MS,
    path: "/",
};

export const registerUser = async ({ name, email, password, role, phone }) => {
    const [existingEmail, existingPhone] = await Promise.all([
        UserModel.findOne({ email, isEmailVerified: true }).select("_id").lean(),
        UserModel.findOne({ phone, isPhoneVerified: true }).select("_id").lean(),
    ]);

    if (existingEmail) {
        throw new ApiError(409, "Email is already registered");
    }

    if (existingPhone) {
        throw new ApiError(409, "Phone number is already registered");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    try {
        const user = await UserModel.create({
            name,
            email,
            phone,
            role,
            password: hashedPassword,
        });

        return {
            id: user._id,
            name: user.name,
            email: user.email,
            verificationToken: generateVerificationToken(user._id),
        };
    } catch (error) {
        if (error.code === 11000) {
            throw new ApiError(409, "Email or phone number is already registered");
        }
        throw error;
    }
};

export const authenticateUser = async ({ email, password, device }) => {
    const existingUser = await UserModel.findOne({ email }).select("+password");

    if (!existingUser) {
        throw new ApiError(401, "Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(password, existingUser.password);
    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid credentials");
    }

    if (!existingUser.isActive) {
        throw new ApiError(
            403,
            "Your account has been suspended or blocked. Please contact support."
        );
    }

    if (
        existingUser.role === "provider" &&
        (!existingUser.isEmailVerified || !existingUser.isPhoneVerified)
    ) {
        const err = new ApiError(
            403,
            "Please verify your email and phone number before logging in.",
            { code: "VERIFICATION_REQUIRED" }
        );
        err.extra = {
            isEmailVerified: existingUser.isEmailVerified,
            isPhoneVerified: existingUser.isPhoneVerified,
            verificationToken: generateVerificationToken(existingUser._id),
        };
        throw err;
    }

    const sessionId = new mongoose.Types.ObjectId();
    const accessToken = generateAccessToken(existingUser._id, sessionId);
    const refreshToken = generateRefreshToken(existingUser._id, sessionId);

    await sessionModel.create({
        _id: sessionId,
        userId: existingUser._id,
        refreshTokenHash: hashToken(refreshToken),
        device: device || "Unknown",
        expiresAt: new Date(Date.now() + SEVEN_DAYS_MS),
    });



    return {
        accessToken,
        refreshToken,
        user: {
            id: existingUser._id,
            name: existingUser.name,
            email: existingUser.email,
            role: existingUser.role
        },
    };
};

export const getCurrentUser = async (userId) => {
    const user = await UserModel.findById(userId)
        .select(
            "name email phone isEmailVerified isPhoneVerified role createdAt isProfileComplete isActive"
        )
        .lean();

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (!user.isActive) {
        throw new ApiError(403, "Your account has been suspended or blocked.");
    }


    return {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified,
        isProfileCompleted: user.isProfileComplete,
        role: user.role,
        createdAt: user.createdAt
    };
};

export const refreshUserSession = async (incomingRefreshToken) => {
    if (!incomingRefreshToken) {
        throw new ApiError(401, "Refresh token missing");
    }

    const result = verifyRefreshToken(incomingRefreshToken);
    if (!result.success) {
        throw new ApiError(401, "Invalid credentials");
    }

    const incomingHash = hashToken(incomingRefreshToken);
    const newAccessToken = generateAccessToken(result.decoded.sub, result.decoded.sid);
    const newRefreshToken = generateRefreshToken(result.decoded.sub, result.decoded.sid);

    const updatedSession = await sessionModel.findOneAndUpdate(
        {
            _id: result.decoded.sid,
            userId: result.decoded.sub,
            refreshTokenHash: incomingHash,
            revokedAt: null,
            expiresAt: { $gt: new Date() },
        },
        {
            $set: {
                refreshTokenHash: hashToken(newRefreshToken),
                expiresAt: new Date(Date.now() + SEVEN_DAYS_MS),
            },
        },
        { returnDocument: "after" }
    );

    if (!updatedSession) {
        throw new ApiError(401, "Invalid, expired, or revoked session");
    }

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

export const revokeUserSession = async (incomingRefreshToken) => {
    if (!incomingRefreshToken) return;

    const result = verifyRefreshToken(incomingRefreshToken);
    if (!result.success) return;

    await sessionModel.findOneAndUpdate(
        {
            _id: result.decoded.sid,
            userId: result.decoded.sub,
            revokedAt: null,
        },
        { $set: { revokedAt: new Date() } }
    );
};
