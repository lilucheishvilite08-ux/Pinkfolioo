import express from "express";
import Library from "../models/Library.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// CREATE LIBRARY
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Library name is required.",
      });
    }

    const library = new Library({
      name: name.trim(),
      createdBy: req.userId,
    });

    await library.save();

    res.status(201).json({
      success: true,
      message: "Library created successfully!",
      library,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You already have a library with this name.",
      });
    }

    console.error("Create library error:", error);

    res.status(500).json({
      success: false,
      message: "Could not create library.",
    });
  }
});

// GET MY LIBRARIES
router.get("/", authMiddleware, async (req, res) => {
  try {
    const libraries = await Library.find({
      createdBy: req.userId,
    }).sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: libraries.length,
      libraries,
    });
  } catch (error) {
    console.error("Get libraries error:", error);

    res.status(500).json({
      success: false,
      message: "Could not retrieve libraries.",
    });
  }
});

export default router;
