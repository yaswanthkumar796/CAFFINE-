const express = require("express");
const MenuItem = require("../models/MenuItem");

const router = express.Router();

// Escape regex special characters to prevent ReDoS on search queries
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET /menu - Fetch all items with optional ?category= and ?search= filters
router.get("/", async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (category && category !== "All") {
      filter.category = new RegExp(`^${escapeRegex(String(category).trim())}$`, "i");
    }

    if (search && String(search).trim().length > 0) {
      const safeSearch = escapeRegex(String(search).trim());
      filter.$or = [
        { name: new RegExp(safeSearch, "i") },
        { category: new RegExp(safeSearch, "i") },
        { description: new RegExp(safeSearch, "i") },
      ];
    }

    const items = await MenuItem.find(filter).sort({ createdAt: 1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// GET /menu/random - Fetch one random in-stock item using $sample
router.get("/random", async (req, res, next) => {
  try {
    const results = await MenuItem.aggregate([
      { $match: { inStock: true } },
      { $sample: { size: 1 } },
    ]);

    if (!results || results.length === 0) {
      return res.status(404).json({ error: "No in-stock menu items available" });
    }

    res.json(results[0]);
  } catch (err) {
    next(err);
  }
});

// POST /menu - Bulk insert validated menu items
router.post("/", async (req, res, next) => {
  try {
    const items = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Request body must be a non-empty array of items" });
    }

    for (const item of items) {
      if (!item.name || !item.category || typeof item.price !== "number" || item.price < 0) {
        return res.status(400).json({
          error: "Each item requires a valid name, category, and non-negative numeric price",
        });
      }
    }

    const inserted = await MenuItem.insertMany(items);
    res.status(201).json({
      message: "Items added successfully",
      count: inserted.length,
      items: inserted,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
