require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ✅ MongoDB Connection
const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/caffine_db";
mongoose
  .connect(mongoUri)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.log("❌ MongoDB connection failed:", err.message));

// ✅ Schema
const menuSchema = new mongoose.Schema({
  name: String,
  category: String,
  price: Number,
  inStock: { type: Boolean, default: true },
  image: String,
});

// ✅ Model
const MenuItem = mongoose.model("MenuItem", menuSchema);

// ✅ Routes

// Add multiple items
app.post("/menu", async (req, res) => {
  try {
    const items = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ error: "Request body must be an array of items" });
    }

    await MenuItem.insertMany(items);
    res.json({ message: "✅ Items added successfully!" });
  } catch (err) {
    res.status(500).json({ error: "Error adding items", details: err.message });
  }
});

// Get all items
app.get("/menu", async (req, res) => {
  try {
    const items = await MenuItem.find();
    res.json(items);
  } catch {
    res.status(500).json({ error: "Error fetching menu" });
  }
});

// Get one random available item
app.get("/menu/random", async (req, res) => {
  try {
    const items = await MenuItem.find({ inStock: true });
    const random = items[Math.floor(Math.random() * items.length)];
    res.json(random);
  } catch {
    res.status(500).json({ error: "Error fetching random item" });
  }
});

// ✅ Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`☕ CAFFINE server running on port ${PORT}`));
