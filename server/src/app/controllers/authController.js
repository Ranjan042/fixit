import { matchedData } from "express-validator";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
    REFRESH_COOKIE_OPTIONS,
    registerUser,
    authenticateUser,
    getCurrentUser,
    refreshUserSession,
    revokeUserSession,
} from "../services/authService.js";

export const register = async (req, res) => {
    try {
        const { name, email, phone, password, role } = req.body;

        const existingUser = await UserModel.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await UserModel.create({
            name,
            email,
            phone,
            role,
            password: hashedPassword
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
        console.error("Register error:", error);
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

    res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTIONS);

    return res.status(200).json({
        success: true,
        message: "User logged in successfully",
        accessToken,
        user,
    });
});

export const me = asyncHandler(async (req, res) => {
    const user = await getCurrentUser(req.user.sub);

    return res.status(200).json({
        success: true,
        message: "User fetched successfully",
        user,
    });
});

export const refreshToken = asyncHandler(async (req, res) => {
    const { accessToken, refreshToken: rotatedRefreshToken } =
        await refreshUserSession(req.cookies?.refreshToken);

    res.cookie("refreshToken", rotatedRefreshToken, REFRESH_COOKIE_OPTIONS);

    return res.status(200).json({
        success: true,
        accessToken,
    });
});

export const logout = asyncHandler(async (req, res) => {
    await revokeUserSession(req.cookies?.refreshToken);

    const { maxAge: _maxAge, ...clearCookieOptions } = REFRESH_COOKIE_OPTIONS;
    res.clearCookie("refreshToken", clearCookieOptions);

    return res.status(200).json({
        success: true,
        message: "Logged out successfully",
    });
});
