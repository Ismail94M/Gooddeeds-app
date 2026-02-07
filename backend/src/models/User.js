const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    user_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    display_name: {
      type: String,
      default: "",
    },
    total_points: {
      type: Number,
      default: 0,
      min: 0,
    },
    deeds_given: {
      type: Number,
      default: 0,
      min: 0,
    },
    deeds_received: {
      type: Number,
      default: 0,
      min: 0,
    },
    points_as_giver: {
      type: Number,
      default: 0,
      min: 0,
    },
    points_as_receiver: {
      type: Number,
      default: 0,
      min: 0,
    },
    qr_code: {
      type: String,
      default: "",
    },
    badges: [
      {
        type: String,
        enum: ["bronze", "silver", "gold"],
      },
    ],
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  },
);

userSchema.index({ total_points: -1 });
userSchema.index({ created_at: -1 });

userSchema.methods.getMaskedId = function () {
  const id = this.user_id;
  if (id.length <= 6) return id.slice(0, 2) + "***";
  return id.slice(0, 3) + "***" + id.slice(-3);
};

userSchema.methods.updateBadges = function () {
  const badges = [];
  if (this.total_points >= 100) badges.push("gold");
  if (this.total_points >= 50) badges.push("silver");
  if (this.total_points >= 20) badges.push("bronze");
  this.badges = badges;
};

const User = mongoose.model("User", userSchema);

module.exports = User;
