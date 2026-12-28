import mongoose from "mongoose";

const starSchema = new mongoose.Schema(
  {
    artwork: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Artwork",
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

// One user can star each artwork only once.
starSchema.index({ artwork: 1, user: 1 }, { unique: true });

const Star = mongoose.model("Star", starSchema);

export default Star;
