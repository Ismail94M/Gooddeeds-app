const { nanoid } = require("nanoid");
const GoodDeed = require("../models/GoodDeed");
const User = require("../models/User");
const { POINTS, CATEGORIES } = require("../config/constants");

// Create a good deed
exports.createDeed = async (req, res, next) => {
  try {
    const giver_user_id = req.user.user_id;
    const { receiver_user_id, category, description } = req.body;

    // ===== CRITICAL: Prevent self-submission =====
    if (giver_user_id === receiver_user_id) {
      return res.status(400).json({
        success: false,
        message:
          "💛 Good deeds are meant for others! You cannot log a deed for yourself.",
        error_code: "SELF_DEED_NOT_ALLOWED",
      });
    }

    // Verify receiver exists
    const receiver = await User.findOne({ user_id: receiver_user_id });
    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "Receiver not found. Please check the user ID.",
      });
    }

    // Verify giver exists
    const giver = await User.findOne({ user_id: giver_user_id });
    if (!giver) {
      return res.status(404).json({
        success: false,
        message: "Giver account not found.",
      });
    }

    // Create the deed
    const deed = await GoodDeed.create({
      deed_id: "DEED-" + nanoid(12),
      giver_user_id,
      receiver_user_id,
      category,
      description,
      giver_points: POINTS.GIVER,
      receiver_points: POINTS.RECEIVER,
    });

    // Update giver points
    giver.total_points += POINTS.GIVER;
    giver.points_as_giver += POINTS.GIVER;
    giver.deeds_given += 1;
    giver.updateBadges();
    await giver.save();

    // Update receiver points
    receiver.total_points += POINTS.RECEIVER;
    receiver.points_as_receiver += POINTS.RECEIVER;
    receiver.deeds_received += 1;
    receiver.updateBadges();
    await receiver.save();

    const categoryInfo = CATEGORIES.find((c) => c.id === category);

    res.status(201).json({
      success: true,
      message: `🎉 Amazing! Good deed logged successfully!`,
      data: {
        deed_id: deed.deed_id,
        category: categoryInfo,
        description: deed.description,
        giver_points_earned: POINTS.GIVER,
        receiver_points_earned: POINTS.RECEIVER,
        giver_total_points: giver.total_points,
        timestamp: deed.timestamp,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get feed of good deeds
exports.getFeed = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, category, sort = "recent" } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));

    const filter = {};
    if (category && category !== "all") {
      filter.category = category;
    }

    const sortOption = sort === "oldest" ? { timestamp: 1 } : { timestamp: -1 };

    const [deeds, total] = await Promise.all([
      GoodDeed.find(filter)
        .sort(sortOption)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      GoodDeed.countDocuments(filter),
    ]);

    // Mask user IDs in feed
    const maskedDeeds = await Promise.all(
      deeds.map(async (deed) => {
        const giver = await User.findOne({ user_id: deed.giver_user_id });
        const receiver = await User.findOne({ user_id: deed.receiver_user_id });
        const categoryInfo = CATEGORIES.find((c) => c.id === deed.category);

        return {
          deed_id: deed.deed_id,
          giver_masked_id: giver ? giver.getMaskedId() : "Unknown",
          giver_display_name: giver ? giver.display_name : "Anonymous",
          receiver_masked_id: receiver ? receiver.getMaskedId() : "Unknown",
          receiver_display_name: receiver ? receiver.display_name : "Anonymous",
          category: categoryInfo,
          description: deed.description,
          giver_points: deed.giver_points,
          receiver_points: deed.receiver_points,
          timestamp: deed.timestamp,
        };
      }),
    );

    res.json({
      success: true,
      data: {
        deeds: maskedDeeds,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
          hasMore: pageNum < Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get single deed
exports.getDeed = async (req, res, next) => {
  try {
    const deed = await GoodDeed.findOne({ deed_id: req.params.deed_id }).lean();
    if (!deed) {
      return res
        .status(404)
        .json({ success: false, message: "Deed not found" });
    }

    const giver = await User.findOne({ user_id: deed.giver_user_id });
    const receiver = await User.findOne({ user_id: deed.receiver_user_id });
    const categoryInfo = CATEGORIES.find((c) => c.id === deed.category);

    res.json({
      success: true,
      data: {
        deed_id: deed.deed_id,
        giver_masked_id: giver ? giver.getMaskedId() : "Unknown",
        receiver_masked_id: receiver ? receiver.getMaskedId() : "Unknown",
        category: categoryInfo,
        description: deed.description,
        giver_points: deed.giver_points,
        receiver_points: deed.receiver_points,
        timestamp: deed.timestamp,
      },
    });
  } catch (error) {
    next(error);
  }
};
