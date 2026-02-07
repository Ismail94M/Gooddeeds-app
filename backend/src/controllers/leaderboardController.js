const User = require("../models/User");
const GoodDeed = require("../models/GoodDeed");
const { BADGES } = require("../config/constants");

// Get leaderboard
exports.getLeaderboard = async (req, res, next) => {
  try {
    const { period = "all", limit = 20, page = 1 } = req.query;
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const pageNum = Math.max(1, parseInt(page));

    let users;
    let total;

    if (period === "weekly") {
      // Weekly: aggregate points from deeds in last 7 days
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);

      const pipeline = [
        { $match: { timestamp: { $gte: weekAgo } } },
        {
          $facet: {
            giverPoints: [
              {
                $group: {
                  _id: "$giver_user_id",
                  points: { $sum: "$giver_points" },
                  count: { $sum: 1 },
                },
              },
            ],
            receiverPoints: [
              {
                $group: {
                  _id: "$receiver_user_id",
                  points: { $sum: "$receiver_points" },
                  count: { $sum: 1 },
                },
              },
            ],
          },
        },
      ];

      const [result] = await GoodDeed.aggregate(pipeline);

      const pointsMap = {};

      result.giverPoints.forEach((g) => {
        if (!pointsMap[g._id]) pointsMap[g._id] = { total_points: 0, deeds: 0 };
        pointsMap[g._id].total_points += g.points;
        pointsMap[g._id].deeds += g.count;
      });

      result.receiverPoints.forEach((r) => {
        if (!pointsMap[r._id]) pointsMap[r._id] = { total_points: 0, deeds: 0 };
        pointsMap[r._id].total_points += r.points;
        pointsMap[r._id].deeds += r.count;
      });

      const sortedEntries = Object.entries(pointsMap).sort(
        (a, b) => b[1].total_points - a[1].total_points,
      );

      total = sortedEntries.length;
      const paged = sortedEntries.slice(
        (pageNum - 1) * limitNum,
        pageNum * limitNum,
      );

      const userIds = paged.map(([uid]) => uid);
      const userDocs = await User.find({ user_id: { $in: userIds } });
      const userMap = {};
      userDocs.forEach((u) => {
        userMap[u.user_id] = u;
      });

      users = paged.map(([uid, data], idx) => {
        const user = userMap[uid];
        return {
          rank: (pageNum - 1) * limitNum + idx + 1,
          user_id: uid,
          masked_id: user ? user.getMaskedId() : uid.slice(0, 3) + "***",
          display_name: user ? user.display_name : "Anonymous",
          total_points: data.total_points,
          badge: getBadge(data.total_points),
        };
      });
    } else {
      // All-time
      total = await User.countDocuments({ total_points: { $gt: 0 } });
      const userDocs = await User.find({ total_points: { $gt: 0 } })
        .sort({ total_points: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum);

      users = userDocs.map((user, idx) => ({
        rank: (pageNum - 1) * limitNum + idx + 1,
        user_id: user.user_id,
        masked_id: user.getMaskedId(),
        display_name: user.display_name,
        total_points: user.total_points,
        badge: getBadge(user.total_points),
      }));
    }

    res.json({
      success: true,
      data: {
        leaderboard: users,
        period,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

function getBadge(points) {
  if (points >= BADGES.GOLD.min) return BADGES.GOLD;
  if (points >= BADGES.SILVER.min) return BADGES.SILVER;
  if (points >= BADGES.BRONZE.min) return BADGES.BRONZE;
  return null;
}
