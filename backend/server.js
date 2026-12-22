require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { pool } = require("./src/config/db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));

app.use("/api", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false
}));

app.use("/api/auth", require("./src/routes/authRoutes"));

app.get("/", (req, res) => {
  res.json({ message: "CampusConnect API is running." });
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "CampusConnect Backend",
    timestamp: new Date().toISOString()
  });
});


app.get("/api/health/db", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT current_database() AS database, NOW() AS server_time"
    );

    res.json({
      status: "connected",
      database: result.rows[0].database,
      serverTime: result.rows[0].server_time
    });
  } catch (error) {
    console.error("Database health check failed:", error.message);
    res.status(503).json({
      status: "disconnected",
      message: "Database connection unavailable."
    });
  }
});
app.listen(PORT, "0.0.0.0", () => {
  console.log(`CampusConnect API running on port ${PORT}`);
});