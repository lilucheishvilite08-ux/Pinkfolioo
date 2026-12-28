import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import authRoutes from "./routes/authRoutes.js";
import authMiddleware from "./middleware/authMiddleware.js";
import artworkRoutes from "./routes/artworkRoutes.js";
import libraryRoutes from "./routes/LibraryRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import starRoutes from "./routes/starRoutes.js";
import dns from "dns";

dotenv.config();
if (process.env.MONGO_URI.startsWith("mongodb+srv://")) {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

const app = express();
const PORT = process.env.PORT || 5001;

app.use(
  cors({
    origin: ["http://localhost:5174", "https://pinky-e1ar.vercel.app"],
  }),
);
app.use(express.json());
app.use("/uploads", express.static("uploads"));
app.use("/api/auth", authRoutes);
app.use("/api/stars", starRoutes);
app.use("/api/artworks", artworkRoutes);
app.use("/api/libraries", libraryRoutes);
app.use("/api/profiles", profileRoutes);
// HANDLE UPLOAD AND SERVER ERRORS
app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err);
  console.error("ERROR NAME:", err.name);
  console.error("ERROR MESSAGE:", err.message);
  console.error("ERROR STATUS:", err.http_code || err.status);
  console.error("ERROR DETAILS:", err.error || err.storageErrors);

  res.status(err.http_code || err.status || 500).json({
    success: false,
    message: err.message || "Something went wrong.",
  });
});
app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({
    success: true,
    message: "You accessed a protected route!",
    userId: req.userId,
  });
});

app.get("/", (req, res) => {
  res.send("pinkiflooo");
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Our backend is working!",
  });
});

// Connect to MongoDB and start the server
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }
}

startServer();
