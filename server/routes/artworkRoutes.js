import express from "express";
import Artwork from "../models/Artwork.js";
import upload from "../middleware/uploadMiddleware.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// CREATE ARTWORK
router.post("/", authMiddleware, upload.single("image"), async (req, res) => {
  try {
    const { title, description, library, visibility } = req.body;

    const imageUrl = req.file ? req.file.path : req.body.imageUrl || "";

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Artwork title is required.",
      });
    }

    const artwork = new Artwork({
      title,
      description,
      imageUrl,
      library,
      visibility,
      createdBy: req.userId,
    });

    await artwork.save();

    res.status(201).json({
      success: true,
      message: "Artwork created successfully!",
      artwork,
    });
  } catch (error) {
    console.error("ARTWORK UPLOAD ERROR:", error);
    console.error(
      "CLOUDINARY DETAILS:",
      error.error || error.http_code || error.message,
    );

    res.status(500).json({
      success: false,
      message: error.message || "Upload failed",
    });
  }
});

// GET PUBLIC ARTWORK FOR EXPLORE
router.get("/explore", async (req, res) => {
  try {
    const artworks = await Artwork.find({
      visibility: "public",
    })
      .populate("createdBy", "username name profilePicture")
      .sort({ createdAt: -1 });

    const Star = (await import("../models/Star.js")).default;

    const artworksWithStars = await Promise.all(
      artworks.map(async (artwork) => {
        const starCount = await Star.countDocuments({
          artwork: artwork._id,
        });

        return {
          ...artwork.toObject(),
          starCount,
        };
      }),
    );
    console.log("EXPLORE WITH STARS:", artworksWithStars);

    res.json({ artworks: artworksWithStars });
  } catch (error) {
    console.error("Explore error:", error);

    res.status(500).json({
      message: "Could not load public artwork.",
    });
  }
});

// READ MY ARTWORK
router.get("/", authMiddleware, async (req, res) => {
  try {
    const artworks = await Artwork.find({
      createdBy: req.userId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: artworks.length,
      artworks,
    });
  } catch (error) {
    console.error("Get artwork error:", error);

    res.status(500).json({
      success: false,
      message: "Could not retrieve artwork.",
    });
  }
});

// UPDATE ARTWORK
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { title, description, imageUrl, library, visibility } = req.body;

    if (title !== undefined && !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Artwork title cannot be empty.",
      });
    }

    const artwork = await Artwork.findOneAndUpdate(
      {
        _id: req.params.id,
        createdBy: req.userId,
      },
      {
        title,
        description,
        imageUrl,
        library,
        visibility,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!artwork) {
      return res.status(404).json({
        success: false,
        message: "Artwork not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Artwork updated successfully!",
      artwork,
    });
  } catch (error) {
    console.error("Update artwork error:", error);

    res.status(500).json({
      success: false,
      message: "Could not update artwork.",
    });
  }
});

// DELETE ARTWORK
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const artwork = await Artwork.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.userId,
    });

    if (!artwork) {
      return res.status(404).json({
        success: false,
        message: "Artwork not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Artwork deleted successfully!",
    });
  } catch (error) {
    console.error("Delete artwork error:", error);

    res.status(500).json({
      success: false,
      message: "Could not delete artwork.",
    });
  }
});

export default router;
