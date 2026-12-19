import mongoose from "mongoose";

const timeSlotSchema = new mongoose.Schema(
    {
        startTime: {
            type: String,
            required: true,
        },

        endTime: {
            type: String,
            required: true,
        },
    },
    { _id: false }
);

const providerAvailabilitySchema = new mongoose.Schema(
    {
        providerProfileId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ProviderProfile",
            required: true,
        },

        dayOfWeek: {
            type: String,
            enum: [
                "monday",
                "tuesday",
                "wednesday",
                "thursday",
                "friday",
                "saturday",
                "sunday",
            ],
            required: true,
        },

        slots: {
            type: [timeSlotSchema],
            default: [],
        },

        isWorking: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

providerAvailabilitySchema.index(
    {
        providerProfileId: 1,
        dayOfWeek: 1,
    },
    { unique: true }
);

export default mongoose.model(
    "ProviderAvailability",
    providerAvailabilitySchema
);
