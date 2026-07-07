const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { verifyToken, verifyRole } = require("../middleware/auth");

// GET ROUTES
/**
 * @swagger
 * tags:
 *   name: Routes
 *   description: Route management APIs
 */

/**
 * @swagger
 * /api/route:
 *   get:
 *     summary: Get routes for logged-in user's station
 *     tags: [Routes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of routes
 *       500:
 *         description: Server error
 */
router.get("/", verifyToken, verifyRole(["getter", "admin"]), (req, res) => {
  try {
    const station = req.user.station;

    db.query(
      "SELECT * FROM route WHERE source = ?",
      [station],
      (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
      }
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
module.exports = router;