import mongoose from "mongoose";


const providerBusinessProfileSchema = new mongoose.Schema(
    {
        providerProfileId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ProviderProfile",
            required: true,
            unique: true,
        },

        businessName: {
            type: String,
            trim: true,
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

        verificationStatus: {
            type: String,
            enum: ["pending", "verified", "rejected"],
            default: "pending",
        },

        rejectionReason: {
            type: String,
            default: null,
        },
    },
    { timestamps: true }
);

export default mongoose.model(
    "ProviderBusinessProfile",
    providerBusinessProfileSchema
);
