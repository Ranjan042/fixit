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

export const register = asyncHandler(async (req, res) => {
    const payload = matchedData(req, { locations: ["body"] });
    const user = await registerUser(payload);

    return res.status(201).json({
        success: true,
        message: "User registered successfully",
        user,
    });
});

export const login = asyncHandler(async (req, res) => {
    const { email, password } = matchedData(req, { locations: ["body"] });
    const { accessToken, refreshToken, user } = await authenticateUser({
        email,
        password,
        device: req.headers["user-agent"],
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
