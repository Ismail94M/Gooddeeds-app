const express = require("express");
const router = express.Router();
const analyticsController = require("../controllers/analyticsController");

// GET /api/analytics/stats - Overall stats
router.get("/stats", analyticsController.getStats);

// GET /api/analytics/deeds-over-time - Deeds trend
router.get("/deeds-over-time", analyticsController.getDeedsOverTime);

// GET /api/analytics/categories - Category breakdown
router.get("/categories", analyticsController.getCategoryBreakdown);

// GET /api/analytics/top-contributors - Top contributors
router.get("/top-contributors", analyticsController.getTopContributors);

// GET /api/analytics/points-distribution - Points distribution
router.get("/points-distribution", analyticsController.getPointsDistribution);

module.exports = router;
