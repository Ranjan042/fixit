import { body } from "express-validator";
import { validateRequest } from "../middlewares/validateMiddleware.js";
import { buildAddressRules } from "./addressValidator.js";

export const validateCustomerProfileCompletion = [
    ...buildAddressRules("", { labelRequired: true }),

    body("profilePicture")
        .optional()
        .isURL()
        .withMessage("Profile picture must be a valid URL"),

    body("isDefault")
        .optional()
        .isBoolean()
        .withMessage("isDefault must be a boolean"),

    validateRequest,
];
