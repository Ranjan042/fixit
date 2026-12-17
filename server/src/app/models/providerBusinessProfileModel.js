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
            enum: ["NOT_SUBMITTED", "PENDING", "APPROVED", "REJECTED"],
            default: "NOT_SUBMITTED",
        },

        rejectionReason: {
            type: String,
            default: null,
        },

        submittedAt: {
            type: Date,
            default: null,
        },

        reviewedAt: {
            type: Date,
            default: null,
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        verificationHistory: [
            {
                status: {
                    type: String,
                    enum: ["PENDING", "APPROVED", "REJECTED"],
                    required: true,
                },
                reason: {
                    type: String,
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
                submittedAt: {
                    type: Date,
                    default: null,
                },
                documentIds: [
                    {
                        type: mongoose.Schema.Types.ObjectId,
                        ref: "ProviderDocument",
                    },
                ],
            },
        ],
    },
    { timestamps: true }
);

providerBusinessProfileSchema.index({ verificationStatus: 1, submittedAt: 1 });

export default mongoose.model(
    "ProviderBusinessProfile",
    providerBusinessProfileSchema
);
