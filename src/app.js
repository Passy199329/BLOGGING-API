const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

const authRoutes = require("./routes/auth.routes");
const blogRoutes = require("./routes/blog.routes");
const errorMiddleware = require("./middlewares/error.middleware");

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Body parser
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);

// Error middleware (ALWAYS last)
app.use(errorMiddleware);

module.exports = app;
