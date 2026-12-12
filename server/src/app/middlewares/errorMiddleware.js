import config from "../config/config.js";

export const notFoundHandler = (req, res) => {
    return res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
};

export const errorHandler = (err, req, res, _next) => {
    const statusCode = err.statusCode || 500;
    const isServerError = statusCode >= 500;

    if (isServerError && config.NODE_ENV !== "test") {
        console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err.stack || err.message);
    }

    const payload = {
        success: false,
        message: isServerError && config.NODE_ENV === "production"
            ? "Internal server error"
            : err.message || "Internal server error",
    };

    if (err.code) payload.code = err.code;
    if (err.errors) payload.errors = err.errors;
    if (err.extra && typeof err.extra === "object") {
        Object.assign(payload, err.extra);
    }

    return res.status(statusCode).json(payload);
};
