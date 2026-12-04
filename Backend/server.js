require("dotenv").config();
const http = require("http");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const { Server } = require("socket.io");

const menuRoutes = require("./routes/menuRoutes");
const orderRoutes = require("./routes/orderRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const allowedEnvOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);

const localOriginPatterns = [
  /^http:\/\/localhost(:\d+)?$/i,
  /^http:\/\/127\.0\.0\.1(:\d+)?$/i,
  /^exp:\/\//i,
];

function corsOriginValidator(origin, callback) {
  // Allow native apps, cURL, Render health checks (no Origin header)
  if (!origin) {
    return callback(null, true);
  }
  // Allow all origins by default if CLIENT_URL is not configured yet
  if (allowedEnvOrigins.length === 0 || allowedEnvOrigins.includes("*")) {
    return callback(null, true);
  }
  if (
    allowedEnvOrigins.includes(origin) ||
    localOriginPatterns.some((pattern) => pattern.test(origin))
  ) {
    return callback(null, true);
  }
  return callback(new Error(`CORS blocked for origin: ${origin}`));
}

const corsOptions = {
  origin: corsOriginValidator,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: corsOptions,
});

app.set("io", io);

app.use(cors(corsOptions));
app.use(express.json());

// MongoDB Connection
const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/caffine_db";
mongoose
  .connect(mongoUri)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.log("❌ MongoDB connection failed:", err.message));

// Socket.IO rooms for live order tracking and Barista queue
io.on("connection", (socket) => {
  socket.on("join:order", (orderId) => {
    if (orderId) {
      socket.join(`order:${orderId}`);
    }
  });

  socket.on("join:barista", () => {
    socket.join("barista");
  });
});

// Health & API Routes
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "caffine-backend" });
});

app.use("/menu", menuRoutes);
app.use("/orders", orderRoutes);
app.use("/payments", paymentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`☕ CAFFINE server running on port ${PORT}`));
