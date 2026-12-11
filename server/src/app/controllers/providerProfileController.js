import providerProfileModel from "../models/providerProfileModel.js";
import addressModel from "../models/addressModel.js";

export const createProviderProfile = async (req, res) => {
    try {
        const userId = req.user.sub;

        const { profilePicture, serviceRadius } = req.body;
        const { label, houseNumber, street, landmark, city, state, pinCode, location } = req.body.address;

        const existingProfile = await providerProfileModel.findOne({ userId });
        
        if (existingProfile) {
            return res.status(400).json({
                success: false,
                message: "Provider profile already exists",
            });
        }

        const providerAddress = new addressModel({
            label,
            houseNumber,
            street,
            landmark,
            city,
            state,
            pinCode,
            location
        });

        const providerProfile = new providerProfileModel({
            userId,
            profilePicture,
            serviceRadius,
            addresses: [providerAddress._id]
        });

        await providerProfile.save();

        res.status(201).json({
            success: true,
            message: "Provider profile created successfully",
        });
        
    } catch (error) {
        console.error("Error creating provider profile:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};