const express = require("express");
const router = express.Router();

const db = require("../config/db");
const { verifyToken, verifyRole } = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   name: Schedule
 *   description: Schedule management (create, update, delete, list)
 */

/* ===================================
   GET ALL SCHEDULES
=================================== */

/**
 * @swagger
 * /api/schedule:
 *   get:
 *     summary: Get all schedules
 *     tags: [Schedule]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of schedules with remaining seats
 *       500:
 *         description: Server error
 */
router.get(
  "/",
  verifyRole(["getter", "admin"]),
  async (req, res) => {
    try {
      const [rows] = await db.promise().query(`
        SELECT *,
        (seatCapacity - soldSeats) AS remainingSeats
        FROM schedule
        ORDER BY id DESC
      `);

      res.json(rows);
    } catch (err) {
      console.log(err);
      res.status(500).json({ message: err.message });
    }
  }
);

/* ===================================
   CREATE SCHEDULE
=================================== */

/**
 * @swagger
 * /api/schedule:
 *   post:
 *     summary: Create a new schedule
 *     tags: [Schedule]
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
 *               - Destination
 *               - creator
 *             properties:
 *               plateNumber:
 *                 type: string
 *               Destination:
 *                 type: string
 *               creator:
 *                 type: string
 *     responses:
 *       200:
 *         description: Schedule created successfully
 *       404:
 *         description: Vehicle or price not found
 */
router.post(
  "/",
  verifyRole(["getter", "admin"]),
  async (req, res) => {
    try {
      const { plateNumber, Destination, creator } = req.body;

      // Vehicle
      const [vehicleRows] = await db.promise().query(
        `SELECT * FROM vehicle WHERE plateNumber = ?`,
        [plateNumber]
      );

      if (vehicleRows.length === 0) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      const vehicle = vehicleRows[0];

      // Price
      const [priceRows] = await db.promise().query(
        `SELECT totalPrice FROM price WHERE Destination = ? AND VehicleLevel = ?`,
        [Destination, vehicle.level]
      );

      if (priceRows.length === 0) {
        return res.status(404).json({ message: "Price not found for selected route" });
      }

      const price = priceRows[0];

      await db.promise().query(
        `INSERT INTO schedule
        (plateNumber, Destination, creator, seatCapacity, totalPrice, soldSeats)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
          plateNumber,
          Destination,
          creator,
          vehicle.seatCapacity,
          price.totalPrice,
          0
        ]
      );

      await db.promise().query(
        `UPDATE vehicle SET status = 'SCHEDULED' WHERE plateNumber = ?`,
        [plateNumber]
      );

      res.json({
        success: true,
        message: "Schedule Created Successfully"
      });

    } catch (err) {
      console.log(err);
      res.status(500).json({ message: err.message });
    }
  }
);

/* ===================================
   UPDATE SCHEDULE
=================================== */

/**
 * @swagger
 * /api/schedule/{id}:
 *   put:
 *     summary: Update schedule
 *     tags: [Schedule]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               plateNumber:
 *                 type: string
 *               Destination:
 *                 type: string
 *     responses:
 *       200:
 *         description: Schedule updated successfully
 *       404:
 *         description: Vehicle or price not found
 */
router.put(
  "/:id",
  verifyRole(["getter", "admin"]),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { plateNumber, Destination } = req.body;

      const [vehicleRows] = await db.promise().query(
        `SELECT * FROM vehicle WHERE plateNumber = ?`,
        [plateNumber]
      );

      if (vehicleRows.length === 0) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      const vehicle = vehicleRows[0];

      const [priceRows] = await db.promise().query(
        `SELECT totalPrice FROM price WHERE Destination = ? AND VehicleLevel = ?`,
        [Destination, vehicle.level]
      );

      if (priceRows.length === 0) {
        return res.status(404).json({ message: "Price not found" });
      }

      const price = priceRows[0];

      await db.promise().query(
        `UPDATE schedule
         SET plateNumber=?, Destination=?, seatCapacity=?, totalPrice=?
         WHERE id=?`,
        [
          plateNumber,
          Destination,
          vehicle.seatCapacity,
          price.totalPrice,
          id
        ]
      );

      res.json({
        success: true,
        message: "Schedule Updated Successfully"
      });

    } catch (err) {
      console.log(err);
      res.status(500).json({ message: err.message });
    }
  }
);

/* ===================================
   DELETE SCHEDULE
=================================== */

/**
 * @swagger
 * /api/schedule/{id}:
 *   delete:
 *     summary: Delete schedule
 *     tags: [Schedule]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Schedule deleted successfully
 */
router.delete(
  "/:id",
  verifyRole(["getter", "admin"]),
  async (req, res) => {
    try {
      const [scheduleRows] = await db.promise().query(
        `SELECT plateNumber FROM schedule WHERE id = ?`,
        [req.params.id]
      );

      if (scheduleRows.length > 0) {
        await db.promise().query(
          `UPDATE vehicle SET status = 'AVAILABLE' WHERE plateNumber = ?`,
          [scheduleRows[0].plateNumber]
        );
      }

      await db.promise().query(
        `DELETE FROM schedule WHERE id = ?`,
        [req.params.id]
      );

      res.json({
        success: true,
        message: "Schedule Deleted Successfully"
      });

    } catch (err) {
      console.log(err);
      res.status(500).json({ message: err.message });
    }
  }
);

module.exports = router;