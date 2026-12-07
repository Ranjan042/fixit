import express from "express";
import { identifyUser } from "../middlewares/authMiddleware.js";
import { validateCustomerProfileCompletion } from "../validators/profileValidator.js";
import { createCustomerProfile } from "../controllers/profileController.js";

const profileRouter = express.Router();

profileRouter.post("/customer-profile", identifyUser, authorizeVerifiedUser,validateCustomerProfileCompletion, createCustomerProfile);

export default profileRouter;