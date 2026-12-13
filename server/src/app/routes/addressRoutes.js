import { Router } from "express";
import {
    authorizeCompletedProfile,
    authorizeVerifiedUser,
    identifyUser,
} from "../middlewares/authMiddleware.js";
import {
    validateCreateAddress,
    validateUpdateAddress,
    validateAddressIdParam,
} from "../validators/addressValidator.js";
import {
    GetAddresses,
    AddAddress,
    DeleteAddress,
    UpdateAddress,
    MakeAddressDefault,
} from "../controllers/addressController.js";

const addressRouter = Router();

addressRouter.use(identifyUser, authorizeVerifiedUser, authorizeCompletedProfile);

addressRouter.get("/", GetAddresses);

addressRouter.post("/", validateCreateAddress, AddAddress);

addressRouter.patch("/:addressId", validateUpdateAddress, UpdateAddress);

addressRouter.delete("/:addressId", validateAddressIdParam, DeleteAddress);

addressRouter.post("/set-default/:addressId", validateAddressIdParam, MakeAddressDefault);

export default addressRouter;
