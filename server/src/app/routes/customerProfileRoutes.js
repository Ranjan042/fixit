import express from "express";
import { authorizeVerifiedUser, identifyUser } from "../middlewares/authMiddleware.js";
import { validateCustomerProfileCompletion } from "../validators/profileValidator.js";
import { createCustomerProfile } from "../controllers/profileController.js";

const customerProfileRouter = express.Router();

customerProfileRouter.post("/profile", identifyUser, authorizeVerifiedUser,validateCustomerProfileCompletion, createCustomerProfile);

export default customerProfileRouter;