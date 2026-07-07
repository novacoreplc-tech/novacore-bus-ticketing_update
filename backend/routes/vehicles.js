const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { verifyToken, verifyRole } = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   name: Vehicle
 *   description: Vehicle registration and management
 */

/* ==========================
   GET ALL VEHICLES
========================== */

/**
 * @swagger
 * /api/vehicle:
 *   get:
 *     summary: Get all vehicles
 *     tags: [Vehicle]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of vehicles
 *       500:
 *         description: Server error
 */
router.get(
  "/",
  verifyToken,
  verifyRole(["getter", "admin"]),
  (req, res) => {
    db.query("SELECT * FROM vehicle", (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result);
    });
  }
);

/* ==========================
   INSERT VEHICLE
========================== */

/**
 * @swagger
 * /api/vehicle:
 *   post:
 *     summary: Register a new vehicle
 *     tags: [Vehicle]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - plateNumber
 *               - seatCapacity
 *               - level
 *               - provider
 *               - creator
 *             properties:
 *               plateNumber:
 *                 type: string
 *               seatCapacity:
 *                 type: integer
 *               level:
 *                 type: string
 *               provider:
 *                 type: string
 *               creator:
 *                 type: string
 *     responses:
 *       200:
 *         description: Vehicle registered successfully
 *       500:
 *         description: Server error
 */
router.post(
  "/",
  verifyToken,
  verifyRole(["getter", "admin"]),
  (req, res) => {
    const { plateNumber, seatCapacity, level, provider, creator } = req.body;

    const sql = `
      INSERT INTO vehicle (plateNumber, seatCapacity, level, provider, creator)
      VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [plateNumber, seatCapacity, level, provider, creator],
      (err, result) => {
        if (err) return res.status(500).json(err);

        res.json({
          success: true,
          message: "Vehicle registered successfully",
          result
        });
      }
    );
  }
);

module.exports = router;