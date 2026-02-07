const mongoose = require("mongoose");
const { CATEGORIES } = require("../config/constants");

const categoryIds = CATEGORIES.map((c) => c.id);

const goodDeedSchema = new mongoose.Schema(
  {
    deed_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    giver_user_id: {
      type: String,
      required: true,
      index: true,
    },
    receiver_user_id: {
      type: String,
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: categoryIds,
      index: true,
    },
    description: {
      type: String,
      required: true,
      maxlength: 500,
    },
    giver_points: {
      type: Number,
      required: true,
      default: 1,
    },
    receiver_points: {
      type: Number,
      required: true,
      default: 2,
    },
  },
  {
    timestamps: { createdAt: "timestamp", updatedAt: "updated_at" },
  },
);

goodDeedSchema.index({ timestamp: -1 });
goodDeedSchema.index({ category: 1, timestamp: -1 });

const GoodDeed = mongoose.model("GoodDeed", goodDeedSchema);

module.exports = GoodDeed;
