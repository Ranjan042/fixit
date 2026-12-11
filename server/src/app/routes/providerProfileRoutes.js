import { Router } from "express";
import { identifyUser,authorizeVerifiedUser} from "../middlewares/authMiddleware.js";
import { createProviderProfile } from "../controllers/providerProfileController.js";

const providerProfileRouter = Router();

providerProfileRouter.post("/profile",identifyUser, authorizeVerifiedUser, createProviderProfile);

export default providerProfileRouter;