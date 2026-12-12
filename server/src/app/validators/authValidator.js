import { body, validationResult } from 'express-validator';

function validate(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array().map((error) => ({
                field: error.path,
                message: error.msg,
            })),
        });
    }
    next();
}

export const validateLogin = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required').bail()
        .isEmail().withMessage('Invalid email format')
        .normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required').bail().isLength({ min: 8, max: 64 }).withMessage('Password must be between 8 and 64 characters long'),
    validate
];

const validateNewPassword = (field = 'password') => [
    body(field)
        .notEmpty().withMessage('Password is required').bail()
        .isLength({ min: 8, max: 64 }).withMessage('Password must be between 8 and 64 characters long').bail()
        .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter').bail()
        .matches(/[0-9]/).withMessage('Password must contain a number').bail()
        .matches(/[^A-Za-z0-9]/).withMessage('Password must contain a special character'),
];

export const validateRegister = [
    body('name')
        .trim()
        .trim()
        .notEmpty().withMessage('Name is required').bail()
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be between 2 and 50 characters').bail()
        .matches(/^[a-zA-Z\s]+$/)
        .withMessage('Name must contain only letters and spaces'),

    body('email')
        .trim()
        .notEmpty().withMessage('Email is required').bail()
        .isEmail().withMessage('Invalid email format')
        .normalizeEmail(),

    body('phone')
        .trim()
        .notEmpty().withMessage('Phone number is required').bail()
        .matches(/^\d{10}$/).withMessage('Phone number must be a valid 10-digit number'),

    ...validateNewPassword(),

    body('role')
        .optional()
        .isIn(['customer', 'provider']).withMessage('Invalid role'),
        .isIn(['customer', 'provider']).withMessage('Invalid role'),
    validate

]

export const validateForgotPassword = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required').bail()
        .isEmail().withMessage('Invalid email format')
        .normalizeEmail(),
    validate
];

export const validateResetPassword = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required').bail()
        .isEmail().withMessage('Invalid email format')
        .normalizeEmail(),
    body('otp')
        .notEmpty().withMessage('Verification code is required').bail()
        .matches(/^\d{6}$/).withMessage('Verification code must be 6 digits'),
    ...validateNewPassword(),
    validate
];

