const GoodDeed = require("../models/GoodDeed");
const User = require("../models/User");
const { CATEGORIES } = require("../config/constants");

// Get analytics / stats overview
exports.getStats = async (req, res, next) => {
  try {
    const [totalDeeds, totalUsers, totalPointsAgg] = await Promise.all([
      GoodDeed.countDocuments(),
      User.countDocuments(),
      User.aggregate([
        { $group: { _id: null, total: { $sum: "$total_points" } } },
      ]),
    ]);

    const totalPoints = totalPointsAgg.length > 0 ? totalPointsAgg[0].total : 0;

    res.json({
      success: true,
      data: {
        total_deeds: totalDeeds,
        total_users: totalUsers,
        total_points: totalPoints,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get deeds over time (last 30 days)
exports.getDeedsOverTime = async (req, res, next) => {
  try {
    const daysAgo = parseInt(req.query.days) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysAgo);

    const pipeline = [
      { $match: { timestamp: { $gte: startDate } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$timestamp" },
          },
          count: { $sum: 1 },
          total_points: {
            $sum: { $add: ["$giver_points", "$receiver_points"] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ];

    const results = await GoodDeed.aggregate(pipeline);

    // Fill in missing dates
    const data = [];
    const currentDate = new Date(startDate);
    const today = new Date();

    while (currentDate <= today) {
      const dateStr = currentDate.toISOString().split("T")[0];
      const found = results.find((r) => r._id === dateStr);
      data.push({
        date: dateStr,
        deeds: found ? found.count : 0,
        points: found ? found.total_points : 0,
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// Category breakdown
exports.getCategoryBreakdown = async (req, res, next) => {
  try {
    const pipeline = [
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          total_points: {
            $sum: { $add: ["$giver_points", "$receiver_points"] },
          },
        },
      },
      { $sort: { count: -1 } },
    ];

    const results = await GoodDeed.aggregate(pipeline);

    const data = results.map((r) => {
      const catInfo = CATEGORIES.find((c) => c.id === r._id);
      return {
        category: catInfo || { id: r._id, label: r._id, emoji: "✨" },
        count: r.count,
        total_points: r.total_points,
      };
    });

    // Include categories with 0 deeds
    CATEGORIES.forEach((cat) => {
      if (!data.find((d) => d.category.id === cat.id)) {
        data.push({ category: cat, count: 0, total_points: 0 });
      }
    });

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// Top contributors
exports.getTopContributors = async (req, res, next) => {
  try {
    const limit = Math.min(20, parseInt(req.query.limit) || 10);

    const users = await User.find({ total_points: { $gt: 0 } })
      .sort({ total_points: -1 })
      .limit(limit);

    const data = users.map((user, idx) => ({
      rank: idx + 1,
      masked_id: user.getMaskedId(),
      display_name: user.display_name,
      total_points: user.total_points,
      deeds_given: user.deeds_given,
      deeds_received: user.deeds_received,
    }));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// Points distribution
exports.getPointsDistribution = async (req, res, next) => {
  try {
    const pipeline = [
      {
        $bucket: {
          groupBy: "$total_points",
          boundaries: [0, 10, 20, 50, 100, 200, 500, 1000],
          default: "1000+",
          output: { count: { $sum: 1 } },
        },
      },
    ];

    const results = await User.aggregate(pipeline);

    const labels = [
      "0-9",
      "10-19",
      "20-49",
      "50-99",
      "100-199",
      "200-499",
      "500-999",
      "1000+",
    ];
    const data = labels.map((label, idx) => ({
      range: label,
      count: results[idx] ? results[idx].count : 0,
    }));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
