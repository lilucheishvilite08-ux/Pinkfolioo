import express from "express";
import Star from "../models/Star.js";
import Artwork from "../models/Artwork.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();
// GET MY STARRED ARTWORKS
router.get("/mine", authMiddleware, async (req, res) => {
  try {
    const stars = await Star.find({
      user: req.userId,
    }).select("artwork");

    const starredArtworkIds = stars.map((star) => star.artwork.toString());

    res.json({
      starredArtworkIds,
    });
  } catch (error) {
    console.error("Get stars error:", error);

    res.status(500).json({
      message: "Could not load your stars.",
    });
  }
});

// STAR AN ARTWORK
router.post("/:artworkId", authMiddleware, async (req, res) => {
  try {
    const artwork = await Artwork.findOne({
      _id: req.params.artworkId,
      visibility: "public",
    });

    if (!artwork) {
      return res.status(404).json({
        message: "Artwork not found.",
      });
    }

    const existingStar = await Star.findOne({
      artwork: artwork._id,
      user: req.userId,
    });

    if (existingStar) {
      return res.status(409).json({
        message: "You already starred this artwork.",
      });
    }

    await Star.create({
      artwork: artwork._id,
      user: req.userId,
    });

    res.status(201).json({
      message: "Artwork starred! ⭐",
    });
  } catch (error) {
    console.error("Star error:", error);

    res.status(500).json({
      message: "Could not star artwork.",
    });
  }
});

// REMOVE A STAR
router.delete("/:artworkId", authMiddleware, async (req, res) => {
  try {
    const deletedStar = await Star.findOneAndDelete({
      artwork: req.params.artworkId,
      user: req.userId,
    });

    if (!deletedStar) {
      return res.status(404).json({
        message: "Star not found.",
      });
    }

    res.json({
      message: "Star removed.",
    });
  } catch (error) {
    console.error("Unstar error:", error);

    res.status(500).json({
      message: "Could not remove star.",
    });
  }
});

export default router;
