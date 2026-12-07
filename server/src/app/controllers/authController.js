import bcrypt from "bcryptjs"
import UserModel from "../models/userModel.js";
import sessionModel from "../models/sessionModel.js";
import config from "../config/config.js"
import { matchedData } from "express-validator";
import { generateAccessToken, generateRefreshToken, hashToken, verifyRefreshToken } from "../utils/tokenUtils.js";
import { devLog } from "../loger/devloger.js";
import mongoose from "mongoose";

export const register = async (req, res) => {
    try {
        const { name, email, password, role, phone } =
            matchedData(req, { locations: ["body"] });

        const existingEmail = await UserModel.findOne({ email, isEmailVerified: true });

        if (existingEmail) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        const existingPhone = await UserModel.findOne({ phone, isPhoneVerified: true });

        if (existingPhone) {
            return res.status(409).json({
                success: false,
                message: "Phone number is already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await UserModel.create({
            name,
            email,
            phone,
            role,
            password: hashedPassword,
        })

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })


    } catch (error) {
        devLog("Register error: ", error.message)

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email or phone number is already registered"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const existingUser = await UserModel.findOne({ email }).select("+password");

        if (!existingUser) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }
        const isPasswordValid = await bcrypt.compare(
            password,
            existingUser.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        const sessionId = new mongoose.Types.ObjectId();
        const newAccessToken = generateAccessToken(existingUser._id, sessionId);
        const newRefreshToken = generateRefreshToken(existingUser._id, sessionId);

        const expiresAt = new Date(
            Date.now() + 7 * 24 * 60 * 60 * 1000
        );

        await sessionModel.create({
            _id: sessionId,
            userId: existingUser._id,
            refreshTokenHash: hashToken(newRefreshToken),
            device: req.headers["user-agent"] || "Unknown",
            expiresAt
        });


        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: config.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/"
        });


        return res.status(200).json({
            success: true,
            message: "User logged in successfully",
            accessToken: newAccessToken,
            user: {
                id: existingUser._id,
                name: existingUser.name,
                email: existingUser.email
            }
        });

    } catch (error) {

        devLog(error.stack)

        return res.status(500).json({
            success: false,
            message: "Internal server error"

        });
    }
};

export const me = async (req, res) => {
    try {
        const userId = req.user.sub;

        const user = await UserModel.findById(userId)
            .select("name email avatar phone isEmailVerified isPhoneVerified role createdAt isProfileComplete");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "User fetched successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                phone: user.phone,
                isEmailVerified: user.isEmailVerified,
                isPhoneVerified: user.isPhoneVerified,
                isProfileCompleted: user.isProfileComplete,
                role: user.role,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const refreshToken = async (req, res) => {
    try {
        const incomingRefreshToken = req.cookies?.refreshToken;

        if (!incomingRefreshToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token missing"
            })
        }

        const result = verifyRefreshToken(incomingRefreshToken)

        if (!result.success) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            })
        }

        const session = await sessionModel.findOne({
            _id: result.decoded.sid,
            userId: result.decoded.sub,
            refreshTokenHash: hashToken(incomingRefreshToken),
            revokedAt: null,
            expiresAt: { $gt: new Date() }
        });

        if (!session) {
            return res.status(401).json({
                success: false,
                message: "Invalid or revoked session"
            });
        }

        const newAccessToken = generateAccessToken(
            result.decoded.sub,
            result.decoded.sid
        );

        const newRefreshToken = generateRefreshToken(
            result.decoded.sub,
            result.decoded.sid
        );

        const updatedSession = await sessionModel.findOneAndUpdate(
            {
                _id: session._id,
                refreshTokenHash: hashToken(incomingRefreshToken),
                revokedAt: null,
                expiresAt: { $gt: new Date() }
            },
            {
                $set: {
                    refreshTokenHash: hashToken(newRefreshToken),
                    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                }
            },
            { returnDocument: "after" }
        );

        if (!updatedSession) {
            return res.status(401).json({
                success: false,
                message: "Session already refreshed or revoked"
            });
        }

        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: config.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/"
        });

        return res.status(200).json({
            success: true,
            accessToken: newAccessToken
        });

    } catch (error) {
        devLog(error.stack)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

export const logout = async (req, res) => {
    try {
        const incomingRefreshToken = req.cookies?.refreshToken;

        if (incomingRefreshToken) {

            const result = verifyRefreshToken(incomingRefreshToken);

            if (result.success) {
                await sessionModel.findOneAndUpdate(
                    {
                        _id: result.decoded.sid,
                        userId: result.decoded.sub,
                        revokedAt: null
                    },
                    {
                        $set: { revokedAt: new Date() }
                    }
                );
            }
        }

        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: config.NODE_ENV === "production",
            sameSite: "strict",
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });

    } catch (error) {
        devLog(error.stack);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

