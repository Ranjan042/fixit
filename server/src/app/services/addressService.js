import AddressModel from "../models/addressModel.js";
import { ApiError } from "../utils/ApiError.js";

const assertAddressOwnership = (profile, addressId) => {
    const ownsAddress = (profile.addresses || []).some(
        (id) => id.toString() === addressId
    );
    if (!ownsAddress) {
        throw new ApiError(404, "Address not found in profile");
    }
};

export const getUserAddresses = async (profile) => {
    const addressIds = profile.addresses || [];
    if (addressIds.length === 0) return [];

    return AddressModel.find({ _id: { $in: addressIds } }).lean();
};

export const addUserAddress = async (profile, ProfileModel, payload) => {
    const isFirstAddress = (profile.addresses || []).length === 0;

    const savedAddress = await AddressModel.create({
        label: payload.label,
        houseNumber: payload.houseNumber,
        street: payload.street,
        landmark: payload.landmark,
        city: payload.city,
        state: payload.state,
        pinCode: payload.pinCode,
        location: payload.location,
        isDefault: isFirstAddress,
    });

    await ProfileModel.updateOne(
        { _id: profile._id },
        { $push: { addresses: savedAddress._id } }
    );

    return savedAddress;
};

export const updateUserAddress = async (profile, addressId, payload) => {
    assertAddressOwnership(profile, addressId);

    if (!payload || Object.keys(payload).length === 0) {
        throw new ApiError(400, "At least one valid address field is required");
    }

    const updatedAddress = await AddressModel.findByIdAndUpdate(
        addressId,
        { $set: payload },
        { new: true, runValidators: true }
    );

    if (!updatedAddress) {
        throw new ApiError(404, "Address not found");
    }

    return updatedAddress;
};

export const deleteUserAddress = async (profile, ProfileModel, addressId) => {
    assertAddressOwnership(profile, addressId);

    await Promise.all([
        ProfileModel.updateOne(
            { _id: profile._id },
            { $pull: { addresses: addressId } }
        ),
        AddressModel.findByIdAndDelete(addressId),
    ]);
};

export const setDefaultUserAddress = async (profile, addressId) => {
    assertAddressOwnership(profile, addressId);

    await AddressModel.updateMany(
        { _id: { $in: profile.addresses } },
        { $set: { isDefault: false } }
    );

    const updated = await AddressModel.findByIdAndUpdate(
        addressId,
        { $set: { isDefault: true } },
        { new: true }
    );

    if (!updated) {
        throw new ApiError(404, "Address not found");
    }
};
