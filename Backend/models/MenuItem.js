const mongoose = require("mongoose");

const menuSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "Crafted fresh with signature roasted beans.",
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    image: {
      type: String,
      default: "",
      trim: true,
    },
    prepTimeMinutes: {
      type: Number,
      default: 5,
      min: 1,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MenuItem", menuSchema);
