
import mongoose from "mongoose";

const providerDocumentSchema = new mongoose.Schema(
    {
        providerProfileId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ProviderProfile",
            required: true,
            index: true,
        },

        documentType: {
            type: String,
            enum: [
                "aadhaar",
                "pan",
                "driving_license",
                "experience_certificate",
                "business_registration",
                "other",
            ],
            required: true,
        },

        documentUrl: {
            type: String,
            required: true,
        },

        verificationStatus: {
            type: String,
            enum: ["PENDING", "APPROVED", "REJECTED"],
            default: "PENDING",
        },

        rejectionReason: {
            type: String,
            default: null,
        },

        verifiedAt: {
            type: Date,
            default: null,
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        reviewedAt: {
            type: Date,
            default: null,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

providerDocumentSchema.index({ providerProfileId: 1, isActive: 1, verificationStatus: 1 });

export default mongoose.model(
    "ProviderDocument",
    providerDocumentSchema
);
