const express = require("express");
const router = express.Router();
const {
  createAdminToken,
  verifyAdminToken,
  verifyAdminPassword,
} = require("../middleware/adminAuth");

// POST /api/admin/login
router.post("/login", (req, res) => {
  const { password } = req.body || {};

  if (!verifyAdminPassword(password)) {
    return res.status(401).json({
      success: false,
      authenticated: false,
      message: "Invalid admin password.",
    });
  }

  const token = createAdminToken();
  res.json({
    success: true,
    authenticated: true,
    token,
  });
});

// GET /api/admin/verify
router.get("/verify", (req, res) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;
  const authenticated = verifyAdminToken(token);
  res.status(authenticated ? 200 : 401).json({
    success: authenticated,
    authenticated,
  });
});

module.exports = router;
