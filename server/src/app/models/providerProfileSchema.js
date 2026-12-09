
import mongoose from "mongoose";

const providerProfileSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },

        businessName: {
            type: String,
            trim: true,
        },

        profilePicture: {
            type: String,
            default: null,
        },

        bio: {
            type: String,
            trim: true,
            maxlength: 500,
        },

        experienceYears: {
            type: Number,
            min: 0,
            default: 0,
        },

        skills: [{
            type: String,
            trim: true,
        }],

        addresses: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Address",
        }],

        serviceRadius: {
            type: Number,
            default: 10, // kilometers
            min: 1,
        },

        verificationStatus: {
            type: String,
            enum: ["pending", "verified", "rejected"],
            default: "pending",
        },

        rejectionReason: {
            type: String,
            default: null,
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
