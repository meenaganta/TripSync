import mongoose from "mongoose";

const packingItemSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    category: {
      type: String,
      enum: [
        "Clothing",
        "Documents",
        "Electronics",
        "Toiletries",
        "Accessories",
        "Other",
      ],
      default: "Other",
    },
    isPacked: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const PackingItem = mongoose.model("PackingItem", packingItemSchema);

export default PackingItem;
