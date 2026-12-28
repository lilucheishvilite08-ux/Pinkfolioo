import express from "express";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";
import Artwork from "../models/Artwork.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// GET MY PROFILE
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password -email");

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.json({ profile: user });
  } catch (error) {
    res.status(500).json({
      message: "Could not load profile.",
    });
  }
});

// UPLOAD MY PROFILE PICTURE
router.put(
  "/me/profile-picture",
  authMiddleware,
  upload.single("profilePicture"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please choose an image.",
        });
      }

      const profilePicture = `/uploads/${req.file.filename}`;

      const updatedUser = await User.findByIdAndUpdate(
        req.userId,
        { profilePicture },
        { new: true },
      ).select("-password -email");

      if (!updatedUser) {
        return res.status(404).json({
          message: "User not found.",
        });
      }

      res.json({
        message: "Profile picture uploaded successfully!",
        profile: updatedUser,
      });
    } catch (error) {
      console.error("Profile picture upload error:", error);

      res.status(500).json({
        message: "Could not upload profile picture.",
      });
    }
  },
);

// VIEW ANOTHER ARTIST'S PUBLIC PROFILE
router.get("/:username", async (req, res) => {
  try {
    const user = await User.findOne({
      username: req.params.username,
    }).select("username name bio profilePicture createdAt");

    if (!user) {
      return res.status(404).json({
        message: "Artist not found.",
      });
    }

    const artworks = await Artwork.find({
      createdBy: user._id,
      visibility: "public",
    }).sort({ createdAt: -1 });

    res.json({
      profile: user,
      artworks,
    });
  } catch (error) {
    console.error("Public profile error:", error);

    res.status(500).json({
      message: "Could not load artist profile.",
    });
  }
});

// UPDATE MY PROFILE
router.put("/me", authMiddleware, async (req, res) => {
  try {
    const { username, bio, profilePicture } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      {
        username,
        bio,
        profilePicture,
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("-password -email");

    if (!updatedUser) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.json({
      message: "Profile updated successfully!",
      profile: updatedUser,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "That username is already taken.",
      });
    }

    res.status(500).json({
      message: "Could not update profile.",
    });
  }
});

export default router;
