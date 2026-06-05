const express = require("express");

const router = express.Router();

const { register, login } = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");
const restrictTo = require("../middleware/roleMiddleware");

// AUTH ROUTES
router.post("/register", register);
router.post("/login", login);

// PROTECTED TEST ROUTE
router.get("/profile", protect, (req, res) => {
  res.json({
    message: "Protected route accessed",
    user: req.user
  });
});

// ADMIN ONLY ROUTE
router.get("/admin", protect, restrictTo("Admin"), (req, res) => {
  res.json({
    message: "Welcome Admin"
  });
});

const jwt = require("jsonwebtoken");

router.post("/refresh", (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ message: "No refresh token provided" });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    const newAccessToken = jwt.sign(
      { id: decoded.id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.ACCESS_TOKEN_EXPIRE }
    );

    res.json({
      accessToken: newAccessToken
    });

  } catch (error) {
    res.status(403).json({ message: "Invalid refresh token" });
  }
});

module.exports = router;