import {Router} from "express"
import { identifyUser } from "../middlewares/authMiddleware.js";
import { GetAddresses } from "../controllers/addressController.js";

const addressRouter = Router()

addressRouter.get("/", identifyUser, GetAddresses)

export default addressRouter