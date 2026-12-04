const express = require("express");
const mongoose = require("mongoose");
const MenuItem = require("../models/MenuItem");
const { Order, ORDER_STATUSES } = require("../models/Order");
const { calculateItemUnitPrice, SUGAR_LEVELS } = require("../config/pricing");

const router = express.Router();

async function generatePickupToken() {
  for (let attempt = 0; attempt < 5; attempt++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const token = `CAF-${num}`;
    const existing = await Order.exists({ pickupToken: token });
    if (!existing) {
      return token;
    }
  }
  return `CAF-${Date.now().toString().slice(-4)}`;
}

// POST /orders - Create a new order with server-verified pricing
router.post("/", async (req, res, next) => {
  try {
    const { deviceId, items, notes = "", paymentMethod = "Razorpay" } = req.body;
    const validPaymentMethod = ["Razorpay", "Pay at Counter"].includes(paymentMethod)
      ? paymentMethod
      : "Razorpay";

    if (!deviceId || typeof deviceId !== "string") {
      return res.status(400).json({ error: "deviceId is required" });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Order must contain at least one item" });
    }

    const menuIds = items.map((i) => i.menuItemId).filter((id) => mongoose.isValidObjectId(id));
    if (menuIds.length !== items.length) {
      return res.status(400).json({ error: "One or more menuItemId values are invalid" });
    }

    const menuDocs = await MenuItem.find({ _id: { $in: menuIds } });
    const menuMap = new Map(menuDocs.map((doc) => [doc._id.toString(), doc]));

    const normalizedItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const menuDoc = menuMap.get(String(item.menuItemId));
      if (!menuDoc) {
        return res.status(404).json({ error: `Menu item not found: ${item.menuItemId}` });
      }
      if (!menuDoc.inStock) {
        return res.status(400).json({ error: `${menuDoc.name} is currently out of stock` });
      }

      const quantity = Math.max(1, parseInt(item.quantity, 10) || 1);
      const rawCustomizations = item.customizations || {};
      const customizations = {
        size: rawCustomizations.size || "Small",
        milk: rawCustomizations.milk || "Whole",
        sugar: SUGAR_LEVELS.includes(rawCustomizations.sugar) ? rawCustomizations.sugar : "50%",
        addons: Array.isArray(rawCustomizations.addons) ? rawCustomizations.addons : [],
      };

      const unitPrice = calculateItemUnitPrice(menuDoc.price, customizations);
      const lineTotal = unitPrice * quantity;
      totalAmount += lineTotal;

      normalizedItems.push({
        menuItemId: menuDoc._id,
        name: menuDoc.name,
        image: menuDoc.image,
        basePrice: menuDoc.price,
        quantity,
        customizations,
        unitPrice,
        lineTotal,
      });
    }

    const pickupToken = await generatePickupToken();
    const order = await Order.create({
      pickupToken,
      deviceId: deviceId.trim(),
      items: normalizedItems,
      totalAmount,
      notes: String(notes || "").slice(0, 250),
      status: "Placed",
      paymentMethod: validPaymentMethod,
      paymentStatus: "Pending",
    });

    const io = req.app.get("io");
    if (io) {
      io.to("barista").emit("order:created", order);
      io.emit("order:created", order);
    }

    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});

// GET /orders - Fetch orders (by ?deviceId= or ?status=active)
router.get("/", async (req, res, next) => {
  try {
    const { deviceId, status } = req.query;
    const filter = {};

    if (deviceId) {
      filter.deviceId = String(deviceId).trim();
    }

    if (status === "active") {
      filter.status = { $in: ["Placed", "Brewing", "Ready for Pickup"] };
    } else if (status && ORDER_STATUSES.includes(String(status))) {
      filter.status = String(status);
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(50);
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

// GET /orders/:id - Fetch single order by ID
router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid order ID" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json(order);
  } catch (err) {
    next(err);
  }
});

// PATCH /orders/:id/status - Advance or update order status (Barista / Admin)
router.patch("/:id/status", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid order ID" });
    }

    const { status } = req.body;
    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Allowed values: ${ORDER_STATUSES.join(", ")}`,
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const io = req.app.get("io");
    if (io) {
      io.to(`order:${order._id}`).emit("order:updated", order);
      io.to("barista").emit("order:updated", order);
      io.emit("order:updated", order);
    }

    res.json(order);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
