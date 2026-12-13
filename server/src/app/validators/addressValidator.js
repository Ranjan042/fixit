import { body, param } from "express-validator";
import { validateRequest } from "../middlewares/validateMiddleware.js";

const validateCoordinates = (value) => {
    if (
        typeof value !== "object" ||
        value === null ||
        !Array.isArray(value.coordinates) ||
        value.coordinates.length !== 2
    ) {
        throw new Error("Location must contain a coordinates array of length 2");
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
};

/**
 * Generates express-validator rules for address fields either at root (`""`) or nested (`"address."`).
 */
export const buildAddressRules = (prefix = "", { labelRequired = false } = {}) => {
    const field = (name) => (prefix ? `${prefix}.${name}` : name);

    const labelRule = labelRequired
        ? body(field("label"))
              .trim()
              .notEmpty()
              .withMessage("Label is required")
              .bail()
        : body(field("label")).optional().trim();

    return [
        labelRule
            .isIn(["Home", "Work", "Other"])
            .withMessage("Label must be Home, Work, or Other"),

        body(field("houseNumber"))
            .trim()
            .notEmpty()
            .withMessage("House number is required"),

        body(field("street"))
            .trim()
            .notEmpty()
            .withMessage("Street is required"),

        body(field("city"))
            .trim()
            .notEmpty()
            .withMessage("City is required"),

        body(field("landmark"))
            .optional()
            .trim()
            .isString()
            .withMessage("Landmark must be a string"),

        body(field("state"))
            .trim()
            .notEmpty()
            .withMessage("State is required"),

        body(field("pinCode"))
            .trim()
            .notEmpty()
            .withMessage("Pin code is required")
            .bail()
            .matches(/^\d{6}$/)
            .withMessage("Pin code must be a 6-digit number"),

        body(field("location"))
            .optional()
            .custom(validateCoordinates),
    ];
};

export const validateAddressIdParam = [
    param("addressId").isMongoId().withMessage("Invalid addressId"),
    validateRequest,
];

export const validateCreateAddress = [...buildAddressRules(""), validateRequest];

export const validateUpdateAddress = [
    param("addressId").isMongoId().withMessage("Invalid addressId"),

    body("label")
        .optional()
        .trim()
        .isIn(["Home", "Work", "Other"])
        .withMessage("Label must be Home, Work, or Other"),

    body("houseNumber")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("House number cannot be empty"),

    body("street")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Street cannot be empty"),

    body("city")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("City cannot be empty"),

    body("landmark")
        .optional()
        .trim()
        .isString()
        .withMessage("Landmark must be a string"),

    body("state")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("State cannot be empty"),

    body("pinCode")
        .optional()
        .trim()
        .matches(/^\d{6}$/)
        .withMessage("Pin code must be a 6-digit number"),

    body("location").optional().custom(validateCoordinates),

    validateRequest,
];
