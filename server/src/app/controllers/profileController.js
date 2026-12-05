import AddressModel from "../models/addressModel.js";
import CustomerProfileModel from "../models/customerProfile.js";

export const createCustomerProfile = async (req, res) => {
    try {
        const userId = req.user.sub;

        const {
            label,
            houseNumber,
            street,
            landmark,
            city,
            state,
            pinCode,
            location,
            profilePicture,
            isDefault,
        } = req.body;

        const existingProfile = await CustomerProfileModel.findOne({ userId });

        if (existingProfile) {
            return res.status(400).json({
                success: false,
                message: "Customer profile already exists for this user",
            });
        }

        const customerAddress = new AddressModel({
            label,
            houseNumber,
            street,
            landmark,
            city,
            state,
            pinCode,
            location,
            isDefault,
        });

        const savedAddress = await customerAddress.save();
        console.log("Saved Address:", savedAddress); // Log the saved address for debugging
        const addressId = savedAddress._id;

        const customerProfile = new CustomerProfileModel({
            userId,
            profilePicture,
            addresses: [addressId],
            profileCompletedAt: new Date(),
        });

        await customerProfile.save();

        res.status(201).json({
            success: true,
            message: "Customer profile created successfully",
            data: customerProfile,
        });

    } catch (error) {
        console.error("Create Customer Profile Error:", error);
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Customer profile already exists",
            });
        }
        res.status(500).json({ message: "Error creating customer profile" });
    }
}



