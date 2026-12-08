import {Router} from "express"
import { authorizeCompletedProfile, authorizeVerifiedUser, identifyUser } from "../middlewares/authMiddleware.js";
import { GetAddresses,AddAddress,DeleteAddress,UpdateAddress,MakeAddressDefault } from "../controllers/addressController.js";

const addressRouter = Router()

addressRouter.get("/", identifyUser,authorizeVerifiedUser,authorizeCompletedProfile,GetAddresses)

addressRouter.post("/", identifyUser,authorizeVerifiedUser,authorizeCompletedProfile,AddAddress)

addressRouter.patch("/:addressId", identifyUser,authorizeVerifiedUser,authorizeCompletedProfile,UpdateAddress)

addressRouter.delete("/:addressId", identifyUser,authorizeVerifiedUser,authorizeCompletedProfile,DeleteAddress)

addressRouter.post("/set-default/:addressId", identifyUser,authorizeVerifiedUser,authorizeCompletedProfile,MakeAddressDefault)

export default addressRouter