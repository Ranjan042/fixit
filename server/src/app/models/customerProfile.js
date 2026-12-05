import mongoose from "mongoose";

const customerProfileSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        addresses: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Address",
            }
        ],
        profilePicture: {
            type: String,
            default: null,
        },
        profileCompletedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

const CustomerProfileModel = mongoose.model("CustomerProfile", customerProfileSchema);

export default CustomerProfileModel;