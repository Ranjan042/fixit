import { matchedData } from "express-validator";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
    getUserAddresses,
    addUserAddress,
    updateUserAddress,
    deleteUserAddress,
    setDefaultUserAddress,
} from "../services/addressService.js";

export const GetAddresses = asyncHandler(async (req, res) => {
    const addresses = await getUserAddresses(req.userProfile);

    return res.json({
        success: true,
        data: addresses,
    });
});

export const AddAddress = asyncHandler(async (req, res) => {
    const payload = matchedData(req, { locations: ["body"] });
    const savedAddress = await addUserAddress(
        req.userProfile,
        req.userProfileModel,
        payload
    );

    return res.status(201).json({
        success: true,
        message: "Address added successfully",
        data: savedAddress,
    });
});

export const DeleteAddress = asyncHandler(async (req, res) => {
    await deleteUserAddress(
        req.userProfile,
        req.userProfileModel,
        req.params.addressId
    );

    return res.json({
        success: true,
        message: "Address deleted successfully",
    });
});

export const MakeAddressDefault = asyncHandler(async (req, res) => {
    await setDefaultUserAddress(req.userProfile, req.params.addressId);

    return res.json({
        success: true,
        message: "Default address updated successfully",
    });
});

export const UpdateAddress = asyncHandler(async (req, res) => {
    const payload = matchedData(req, { locations: ["body"] });
    const updatedAddress = await updateUserAddress(
        req.userProfile,
        req.params.addressId,
        payload
    );

    return res.json({
        success: true,
        message: "Address updated successfully",
        data: updatedAddress,
    });
});
