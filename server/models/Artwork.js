import mongoose from "mongoose";

const artworkSchema = new mongoose.Schema(
  {
    // Artwork title
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Artwork description
    description: {
      type: String,
      default: "",
      trim: true,
    },

    // Image location (we'll connect image uploads later)
    imageUrl: {
      type: String,
      default: "",
    },

    // Which library the artwork belongs to
    library: {
      type: String,
      default: "Unsorted",
      trim: true,
    },

    // Private or public artwork
    visibility: {
      type: String,
      enum: ["private", "public"],
      default: "private",
    },

    // The user who owns this artwork
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

const Artwork = mongoose.model("Artwork", artworkSchema);

export default Artwork;
