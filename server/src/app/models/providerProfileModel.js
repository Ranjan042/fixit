import mongoose from "mongoose";

const providerProfileSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },

        profilePicture: {
            type: String,
            default: null,
        },

        addresses: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Address",
        }],

        serviceRadius: {
            type: Number,
            default: 10,
            min: 1,
        },

        isAvailable: {
            type: Boolean,
            default: true,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

export default mongoose.model(
    "ProviderProfile",
    providerProfileSchema
);
