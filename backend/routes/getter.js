const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { verifyToken, verifyRole } = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   name: Getter
 *   description: Getter operations for vehicles, routes, and schedules
 */

/* =============================
   PROVIDERS
============================= */

/**
 * @swagger
 * /api/getter/providers:
 *   get:
 *     summary: Get all vehicle providers
 *     tags: [Getter]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of providers
 */
router.get(
  "/providers",
  verifyToken,
  verifyRole(["getter"]),
  async (req, res) => {
    try {
      const [rows] = await db.query(`
        SELECT providerName
        FROM mahiber
        ORDER BY providerName
      `);

      res.json(rows);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/* =============================
   VEHICLES
============================= */

/**
 * @swagger
 * /api/getter/vehicles/{station}:
 *   get:
 *     summary: Get vehicles by station
 *     tags: [Getter]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: station
 *         required: true
 *         schema:
 *           type: string
 *         description: Station name
 *     responses:
 *       200:
 *         description: List of vehicles
 */
router.get(
  "/vehicles/:station",
  verifyToken,
  verifyRole(["getter"]),
  async (req, res) => {
    try {
      const { station } = req.params;

      const [rows] = await db.query(
        "SELECT * FROM vehicle WHERE station = ? ORDER BY id DESC",
        [station]
      );

      res.json(rows);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/**
 * @swagger
 * /api/getter/vehicles:
 *   post:
 *     summary: Add a new vehicle
 *     tags: [Getter]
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
 *               - sideNumber
 *               - station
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
 *               sideNumber:
 *                 type: string
 *               station:
 *                 type: string
 *               creator:
 *                 type: string
 *     responses:
 *       200:
 *         description: Vehicle added successfully
 */
router.post(
  "/vehicles",
  verifyToken,
  verifyRole(["getter"]),
  async (req, res) => {
    try {
      const {
        plateNumber,
        seatCapacity,
        level,
        provider,
        sideNumber,
        station,
        creator
      } = req.body;

      await db.query(
        `
        INSERT INTO vehicle
        (
          plateNumber,
          seatCapacity,
          level,
          provider,
          sideNumber,
          station,
          creator,
          status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, 'AVAILABLE')
        `,
        [
          plateNumber,
          seatCapacity,
          level,
          provider,
          sideNumber,
          station,
          creator
        ]
      );

      res.json({
        success: true,
        message: "Vehicle Added Successfully"
      });

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/**
 * @swagger
 * /api/getter/vehicles/{plateNumber}:
 *   put:
 *     summary: Update vehicle
 *     tags: [Getter]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: plateNumber
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               seatCapacity:
 *                 type: integer
 *               level:
 *                 type: string
 *               provider:
 *                 type: string
 *               sideNumber:
 *                 type: string
 *     responses:
 *       200:
 *         description: Vehicle updated
 */
router.put(
  "/vehicles/:plateNumber",
  verifyToken,
  verifyRole(["getter"]),
  async (req, res) => {
    try {
      const { plateNumber } = req.params;
      const { seatCapacity, level, provider, sideNumber } = req.body;

      await db.query(
        `
        UPDATE vehicle
        SET seatCapacity=?, level=?, provider=?, sideNumber=?
        WHERE plateNumber=?
        `,
        [seatCapacity, level, provider, sideNumber, plateNumber]
      );

      res.json({
        success: true,
        message: "Vehicle Updated"
      });

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/**
 * @swagger
 * /api/getter/vehicles/{plateNumber}:
 *   delete:
 *     summary: Delete vehicle
 *     tags: [Getter]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: plateNumber
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Vehicle deleted
 */
router.delete(
  "/vehicles/:plateNumber",
  verifyToken,
  verifyRole(["getter"]),
  async (req, res) => {
    try {
      await db.query(
        "DELETE FROM vehicle WHERE plateNumber=?",
        [req.params.plateNumber]
      );

      res.json({
        success: true,
        message: "Vehicle Deleted"
      });

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/* =============================
   ROUTES
============================= */
/**
 * @swagger
 * /api/getter/routes/{station}:
 *   get:
 *     summary: Get all routes from a station
 *     tags: [Getter]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: station
 *         required: true
 *         schema:
 *           type: string
 *         description: Source station
 *     responses:
 *       200:
 *         description: List of routes
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   source:
 *                     type: string
 *                   destinationName:
 *                     type: string
 *                   distance:
 *                     type: number
 */
router.get(
  "/routes/:station",
  verifyToken,
  verifyRole(["getter"]),
  async (req, res) => {
    try {
      const { station } = req.params;

      const [rows] = await db.query(
        `
        SELECT *
        FROM route
        WHERE source = ?
        ORDER BY destinationName
        `,
        [station]
      );

      res.json(rows);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/* =============================
   SCHEDULES
============================= */

/**
 * @swagger
 * /api/getter/schedules/{station}:
 *   get:
 *     summary: Get schedules by station
 *     tags: [Getter]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: station
 *         required: true
 *         schema:
 *           type: string
 *         description: Source station name
 *     responses:
 *       200:
 *         description: List of schedules
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   plateNumber:
 *                     type: string
 *                   source:
 *                     type: string
 *                   Destination:
 *                     type: string
 *                   departureDate:
 *                     type: string
 *                     format: date
 *                   departureTime:
 *                     type: string
 *                   seatCapacity:
 *                     type: integer
 *                   soldSeats:
 *                     type: integer
 *                   remainingSeats:
 *                     type: integer
 *                   status:
 *                     type: string
 */
router.get(
  "/schedules/:station",
  verifyToken,
  verifyRole(["getter"]),
  async (req, res) => {
    try {
      const { station } = req.params;

      const [rows] = await db.query(`
        SELECT *,
        (seatCapacity - soldSeats) AS remainingSeats
        FROM schedule
        WHERE source=?
        ORDER BY id DESC
      `, [station]);

      res.json(rows);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/**
 * @swagger
 * /api/getter/schedules/{id}:
 *   delete:
 *     summary: Delete a schedule
 *     tags: [Getter]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Schedule ID
 *     responses:
 *       200:
 *         description: Schedule deleted successfully
 *       404:
 *         description: Schedule not found
 */

router.delete(
  "/schedules/:id",
  verifyToken,
  verifyRole(["getter"]),
  async (req, res) => {
    try {
      await db.query(
        "DELETE FROM schedule WHERE id=?",
        [req.params.id]
      );

      res.json({
        success: true,
        message: "schedule Deleted"
      });

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/**
 * @swagger
 * /api/getter/schedules/{id}:
 *   put:
 *     summary: Update schedule vehicle or destination
 *     tags: [Getter]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Schedule ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - plateNumber
 *               - Destination
 *             properties:
 *               plateNumber:
 *                 type: string
 *               Destination:
 *                 type: string
 *     responses:
 *       200:
 *         description: Schedule updated successfully
 */

router.put(
  "/schedules/:id",
  verifyToken,
  verifyRole(["getter"]),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { plateNumber, Destination } = req.body;
console.log(Destination , plateNumber)
      await db.query(
        `
        UPDATE schedule
        SET plateNumber=?, Destination=?
        WHERE id=?
        `,
        [plateNumber, Destination, id]
      );

      res.json({
        success: true,
        message: "Vehicle Updated"
      });

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);


/**
 * @swagger
 * /api/getter/checkout/{id}:
 *   put:
 *     summary: Check out a schedule
 *     tags: [Getter]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Schedule ID
 *     responses:
 *       200:
 *         description: Schedule checked out successfully
 */
router.put(
  "/checkout/:id",
  verifyToken,
  verifyRole(["getter"]),
  async (req, res) => {
    try {
      await db.query(
        `
        UPDATE schedule
        SET
          status='CHECKEDOUT'
          
        WHERE id=?
        `,
        [req.params.id]
      );

      res.json({
        message: "Checked out successfully."
      });

    } catch (err) {
      res.status(500).json(err);
    }
  }
);


/* =============================
   ENABLE / DISABLE SCHEDULE
============================= */


/**
 * @swagger
 * /api/getter/permit/{id}:
 *   post:
 *     summary: Enable or disable a schedule
 *     tags: [Getter]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Schedule ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currentstatus
 *             properties:
 *               currentstatus:
 *                 type: string
 *                 example: AVAILABLE
 *     responses:
 *       200:
 *         description: Schedule status updated successfully
 */
router.post(
        "/permit/:id", 
        verifyToken, verifyRole(["getter"]),
        async (req, res) => {
            try {
                const scheduleId = req.params.id;
                const status = req.body.currentstatus;
              await db.query(
                `UPDATE schedule SET status=? WHERE id=?`,
                [status, scheduleId]
              );

              res.json({
                message: "SCHEDULE UPDATED",
              });
            } catch (err) {
              console.log(err);
              res.status(500).json(err);
            }
          });



 

module.exports = router;