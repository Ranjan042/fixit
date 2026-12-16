import jwt from "jsonwebtoken"
import crypto from "crypto"
import config from "../config/config.js"



export const generateAccessToken = (userId, sessionId) => {
    return jwt.sign(
        {
            sub: userId.toString(),
            sid: sessionId
        },
        config.ACCESS_TOKEN_SECRET,
        {
            expiresIn: config.ACCESS_TOKEN_EXPIRY
        }
    )
}

export const verifyAccessToken = (token) => {
    try {
        const decoded = jwt.verify(token, config.ACCESS_TOKEN_SECRET);
        return {
            success: true,
            decoded
        }
    } catch (error) {
        return {
            success: false,
            message: error.message
        }
    }
}

export const generateRefreshToken = (userId, sessionId) => {
    return jwt.sign(
        {
            sub: userId.toString(),
            sid: sessionId
        },
        config.REFRESH_TOKEN_SECRET,
        {
            expiresIn: config.REFRESH_TOKEN_EXPIRY
        }
    )
}

export const verifyRefreshToken = (token) => {
    try {
        const decoded = jwt.verify(token, config.REFRESH_TOKEN_SECRET)

        return {
            success: true,
            decoded
        }
    } catch (error) {
        return {
            success: false,
            message: error.message
        }
    }
}

export const generateVerificationToken = (userId) => {
    return jwt.sign(
        {
            sub: userId.toString(),
            scope: "verification",
        },
        config.ACCESS_TOKEN_SECRET,
        {
            expiresIn: "15m",
        }
    );
};

export const hashToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};