import router from "express"
import AddressModel from "../models/addressModel.js";
import ProfileModel from "../models/customerProfile.js";

export const GetAddresses = async (req, res) => {
    try {
        const userId = req.user.sub;

        const profile = await ProfileModel.findOne({ userId }).populate("addresses");

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "Customer profile not found"
            });
        }

        res.json({
            success: true,
            data: profile.addresses
        });
    } catch (error) {
        console.error("Error fetching addresses:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};