const { CATEGORIES } = require("../config/constants");
const express = require("express");
const router = express.Router();

// GET /api/categories - Get all categories
router.get("/", (req, res) => {
  res.json({
    success: true,
    data: CATEGORIES,
  });
});

module.exports = router;
