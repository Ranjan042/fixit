import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
        },
        phone: {
            type: String,
            trim: true,
            default: null,
        },
        password: {
            type: String,
            required: true,
            select: false,
        },
        role: {
            type: String,
            enum: ["customer", "admin", "provider"],
            default: "customer",
        },
        isEmailVerified: {
            type: Boolean,
            default: false
        },
        isPhoneVerified: {
            type: Boolean,
            default: false
        },
        isProfileComplete: {
            type: Boolean,
            default: false,
        },
        isActive: {
            type: Boolean,
            default: true,
        }
    },
    {
        timestamps: true,
    }
);

userSchema.index(
    { email: 1 },
    {
        unique: true,
        partialFilterExpression: {
            isEmailVerified: true,
            email: { $type: "string" }
        }
    }
);

userSchema.index(
    { phone: 1 },
    {
        unique: true,
        partialFilterExpression: {
            isPhoneVerified: true,
            phone: { $type: "string" }
        }
    }
);

const UserModel = mongoose.model("User", userSchema);

export default UserModel;