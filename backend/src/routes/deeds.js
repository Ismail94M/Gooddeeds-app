const express = require("express");
const router = express.Router();
const deedController = require("../controllers/deedController");
const { validateCreateDeed } = require("../middleware/validation");
const auth = require("../middleware/auth");

// POST /api/deeds - Create a new good deed
router.post("/", auth, validateCreateDeed, deedController.createDeed);

// GET /api/deeds - Get feed of deeds
router.get("/", deedController.getFeed);

// GET /api/deeds/:deed_id - Get single deed
router.get("/:deed_id", deedController.getDeed);

module.exports = router;
