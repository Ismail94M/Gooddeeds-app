const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { validateRegister } = require("../middleware/validation");
const auth = require("../middleware/auth");

// POST /api/auth/register - Create anonymous account
router.post("/register", validateRegister, authController.register);

// GET /api/auth/profile - Get current user profile
router.get("/profile", auth, authController.getProfile);

// GET /api/auth/validate/:user_id - Check if user ID exists
router.get("/validate/:user_id", authController.validateUserId);

// POST /api/auth/qr/regenerate - Regenerate QR code
router.post("/qr/regenerate", auth, authController.regenerateQR);

module.exports = router;
