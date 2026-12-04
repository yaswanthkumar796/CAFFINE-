const crypto = require("crypto");
const express = require("express");
const mongoose = require("mongoose");
const Razorpay = require("razorpay");
const { Order } = require("../models/Order");

const router = express.Router();

function getRazorpayCredentials() {
  const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  return { keyId, keySecret, isConfigured: Boolean(keyId && keySecret) };
}

// POST /payments/create-order
router.post("/create-order", async (req, res, next) => {
  try {
    const { orderId } = req.body;
    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({ error: "Invalid orderId" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    if (order.paymentStatus === "Paid") {
      return res.status(400).json({ error: "Order is already paid" });
    }

    const amount = Math.round(order.totalAmount * 100);
    const { keyId, keySecret, isConfigured } = getRazorpayCredentials();

    if (!isConfigured) {
      const mockOrderId = `order_mock_${Date.now()}`;
      order.razorpayOrderId = mockOrderId;
      order.paymentMethod = "Razorpay";
      await order.save();

      return res.json({
        keyId: "rzp_test_mock",
        razorpayOrderId: mockOrderId,
        amount,
        currency: "INR",
        orderId: order._id,
        pickupToken: order.pickupToken,
        isMock: true,
      });
    }

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const rzpOrder = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: order.pickupToken,
    });

    order.razorpayOrderId = rzpOrder.id;
    order.paymentMethod = "Razorpay";
    await order.save();

    res.json({
      keyId,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      orderId: order._id,
      pickupToken: order.pickupToken,
      isMock: false,
    });
  } catch (err) {
    next(err);
  }
});

// POST /payments/verify
router.post("/verify", async (req, res, next) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({ error: "Invalid orderId" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const { keySecret, isConfigured } = getRazorpayCredentials();
    const isMockOrder =
      !isConfigured &&
      typeof razorpay_order_id === "string" &&
      razorpay_order_id.startsWith("order_mock_") &&
      Boolean(razorpay_payment_id);

    if (!isMockOrder) {
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !keySecret) {
        order.paymentStatus = "Failed";
        await order.save();
        return res.status(400).json({ error: "Missing payment verification fields" });
      }

      const expectedSignature = crypto
        .createHmac("sha256", keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      if (expectedSignature !== razorpay_signature) {
        order.paymentStatus = "Failed";
        await order.save();
        const io = req.app.get("io");
        if (io) {
          io.to(`order:${order._id}`).emit("order:updated", order);
          io.to("barista").emit("order:updated", order);
          io.emit("order:updated", order);
        }
        return res.status(400).json({ error: "Invalid payment signature" });
      }
    }

    order.paymentStatus = "Paid";
    order.razorpayPaymentId = razorpay_payment_id || `pay_mock_${Date.now()}`;
    await order.save();

    const io = req.app.get("io");
    if (io) {
      io.to(`order:${order._id}`).emit("order:updated", order);
      io.to("barista").emit("order:updated", order);
      io.emit("order:updated", order);
    }

    res.json({ message: "Payment verified", order });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
