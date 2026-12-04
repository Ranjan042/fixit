
import { body, validationResult } from "express-validator";

function validate(req, res, next) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors.array().map((error) => ({
                field: error.path,
                message: error.msg,
            })),
        });
    }

    next();
}

const validateCustomerProfileCompletion = [
    body("label")
        .trim()
        .notEmpty().withMessage("Label is required")
        .bail()
        .isIn(["Home", "Work", "Other"])
        .withMessage("Label must be Home, Work, or Other"),

    body("houseNumber")
        .trim()
        .notEmpty().withMessage("House number is required"),

    body("street")
        .trim()
        .notEmpty().withMessage("Street is required"),

    body("city")
        .trim()
        .notEmpty().withMessage("City is required"),

    body("landmark")
        .optional()
        .trim()
        .isString().withMessage("Landmark must be a string"),

    body("state")
        .trim()
        .notEmpty().withMessage("State is required"),

    body("pinCode")
        .trim()
        .notEmpty().withMessage("Pin code is required")
        .bail()
        .matches(/^\d{6}$/)
        .withMessage("Pin code must be a 6-digit number"),

    body("location")
        .optional()
        .custom((value) => {
            if (
                typeof value !== "object" ||
                value === null ||
                !Array.isArray(value.coordinates) ||
                value.coordinates.length !== 2
            ) {
                throw new Error(
                    "Location must contain a coordinates array of length 2"
                );
            }

            const [longitude, latitude] = value.coordinates;

            if (
                typeof longitude !== "number" ||
                typeof latitude !== "number" ||
                !Number.isFinite(longitude) ||
                !Number.isFinite(latitude) ||
                longitude < -180 ||
                longitude > 180 ||
                latitude < -90 ||
                latitude > 90
            ) {
                throw new Error("Invalid longitude or latitude");
            }

            return true;
        }),

    body("profilePicture")
        .optional()
        .isURL()
        .withMessage("Profile picture must be a valid URL"),

    body("isDefault")
        .optional()
        .isBoolean()
        .withMessage("isDefault must be a boolean"),

    validate,
];

export { validateCustomerProfileCompletion };
