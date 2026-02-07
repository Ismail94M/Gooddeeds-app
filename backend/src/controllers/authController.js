const jwt = require("jsonwebtoken");
const { nanoid } = require("nanoid");
const QRCode = require("qrcode");
const User = require("../models/User");

// Register (anonymous) - creates a new user with unique ID
exports.register = async (req, res, next) => {
  try {
    const user_id = "GD-" + nanoid(10);
    const display_name =
      req.body.display_name || `Kind Soul #${Math.floor(Math.random() * 9999)}`;

    // Generate QR code as data URL
    const qr_code = await QRCode.toDataURL(user_id, {
      width: 300,
      margin: 2,
      color: { dark: "#1e293b", light: "#ffffff" },
    });

    const user = await User.create({
      user_id,
      display_name,
      qr_code,
      total_points: 0,
      deeds_given: 0,
      deeds_received: 0,
      points_as_giver: 0,
      points_as_receiver: 0,
    });

    const token = jwt.sign(
      { user_id: user.user_id, display_name: user.display_name },
      process.env.JWT_SECRET,
      { expiresIn: "30d" },
    );

    res.status(201).json({
      success: true,
      message: "Welcome to GoodDeeds! 🎉",
      data: {
        user_id: user.user_id,
        display_name: user.display_name,
        qr_code: user.qr_code,
        total_points: user.total_points,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get current user profile
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findOne({ user_id: req.user.user_id });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      data: {
        user_id: user.user_id,
        display_name: user.display_name,
        masked_id: user.getMaskedId(),
        total_points: user.total_points,
        deeds_given: user.deeds_given,
        deeds_received: user.deeds_received,
        points_as_giver: user.points_as_giver,
        points_as_receiver: user.points_as_receiver,
        badges: user.badges,
        qr_code: user.qr_code,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Validate a user ID exists (for checking receiver)
exports.validateUserId = async (req, res, next) => {
  try {
    const { user_id } = req.params;
    const user = await User.findOne({ user_id });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found. Please check the ID and try again.",
      });
    }

    res.json({
      success: true,
      data: {
        user_id: user.user_id,
        masked_id: user.getMaskedId(),
        display_name: user.display_name,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Regenerate QR code
exports.regenerateQR = async (req, res, next) => {
  try {
    const user = await User.findOne({ user_id: req.user.user_id });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const qr_code = await QRCode.toDataURL(user.user_id, {
      width: 300,
      margin: 2,
      color: { dark: "#1e293b", light: "#ffffff" },
    });

    user.qr_code = qr_code;
    await user.save();

    res.json({
      success: true,
      data: { qr_code },
    });
  } catch (error) {
    next(error);
  }
};
