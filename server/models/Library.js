import mongoose from "mongoose";

const librarySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

// Prevent the same user from creating duplicate library names
librarySchema.index({ name: 1, createdBy: 1 }, { unique: true });

const Library = mongoose.model("Library", librarySchema);

export default Library;
