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

export const AddAddress = async (req, res) => {
    try {
        const userId = req.user.sub;
        const { label, houseNumber, street, landmark, city, state, pinCode, location } = req.body;

        const profile = await ProfileModel.findOne({ userId });

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "Customer profile not found"
            });
        }

        const newAddress = new AddressModel({
            label,
            houseNumber,
            street,
            landmark,
            city,
            state,
            pinCode,
            location
        });

        const savedAddress = await newAddress.save();

        profile.addresses.push(savedAddress._id);
        await profile.save();

        res.status(201).json({
            success: true,
            message: "Address added successfully",
            data: savedAddress
        });
    } catch (error) {
        console.error("Error adding address:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const DeleteAddress = async (req, res) => {
    try {
        const userId = req.user.sub;
        const { addressId } = req.params;

        const profile = await ProfileModel.findOne({ userId });

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "Customer profile not found"
            });
        }

        const addressIndex = profile.addresses.indexOf(addressId);

        if (addressIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Address not found in profile"
            });
        }

        profile.addresses.splice(addressIndex, 1);
        await profile.save();
        await AddressModel.findByIdAndDelete(addressId);

        res.json({
            success: true,
            message: "Address deleted successfully"
        });

    } catch (error) {
        console.error("Error deleting address:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

export const MakeAddressDefault = async (req, res) => {
    try {
        const userId = req.user.sub;

        const { addressId } = req.params;

        const profile = await ProfileModel.findOne({ userId });

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "Customer profile not found"
            });
        }

        if (!profile.addresses.includes(addressId)) {
            return res.status(404).json({
                success: false,
                message: "Address not found in profile"
            });
        }

        await AddressModel.updateMany(
            { _id: { $in: profile.addresses } },
            { $set: { isDefault: false } }
        );

        await AddressModel.findByIdAndUpdate(addressId, { $set: { isDefault: true } });

        res.json({
            success: true,
            message: "Default address updated successfully"
        });
    } catch (error) {
        console.error("Error updating default address:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

export const UpdateAddress = async (req, res) => {
    try {
        const userId = req.user.sub;
        const { addressId } = req.params;
        const { label, houseNumber, street, landmark, city, state, pinCode, location } = req.body;

        const profile = await ProfileModel.findOne({ userId });

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "Customer profile not found"
            });
        }
        if (!profile.addresses.includes(addressId)) {
            return res.status(404).json({
                success: false,
                message: "Address not found in profile"
            });
        }

        const updatedAddress = await AddressModel.findByIdAndUpdate

            (
                addressId,
                { label, houseNumber, street, landmark, city, state, pinCode, location },
                { new: true }
            );

        res.json({
            success: true,
            message: "Address updated successfully",
            data: updatedAddress
        });
    } catch (error) {
        console.error("Error updating address:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}
