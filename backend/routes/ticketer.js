const express = require("express");
const router = express.Router();

const db = require("../config/db");
const { verifyToken, verifyRole } = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   name: Ticketer
 *   description: Ticket selling, printing, and finance submission
 */

/* ==========================
   AVAILABLE SCHEDULES
========================== */

/**
 * @swagger
 * /api/ticketer/available:
 *   get:
 *     summary: Get available schedules for ticketing
 *     tags: [Ticketer]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of available schedules
 */
router.get("/available", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.*, v.seatCapacity, p.totalPrice
      FROM schedule s
      JOIN vehicle v ON s.plateNumber = v.plateNumber
      LEFT JOIN price p ON p.Destination = s.Destination AND p.VehicleLevel = v.level
      WHERE (s.status='SCHEDULED') || (s.status='DISABLED')
    `);

    res.json(rows);
  } catch (err) {
    res.status(500).json(err);
  }
});

/* ==========================
   START SELLING
========================== */

/**
 * @swagger
 * /api/ticketer/start/{id}:
 *   put:
 *     summary: Assign schedule to ticketer (start selling)
 *     tags: [Ticketer]
 */
router.put(
  "/start/:id",
  verifyToken,
  verifyRole(["ticketer"]),
  async (req, res) => {
    try {
      const scheduleId = req.params.id;
      const email = req.user.email;

      const [schedule] = await db.query(
        `SELECT * FROM schedule WHERE id=?`,
        [scheduleId]
      );

      if (schedule.length === 0)
        return res.status(404).json({ message: "Schedule not found" });

      if (schedule[0].status !== "SCHEDULED")
        return res.status(400).json({ message: "Already taken" });

      await db.query(
        `UPDATE schedule SET assignedTicketer=?, status='STARTED' WHERE id=?`,
        [email, scheduleId]
      );

      res.json({ message: "Schedule Assigned" });
    } catch (err) {
      res.status(500).json(err);
    }
  }
);

/* ==========================
   MY ACTIVE SCHEDULES
========================== */

/**
 * @swagger
 * /api/ticketer/my-active:
 *   get:
 *     summary: Get active schedules assigned to the logged-in ticketer
 *     tags: [Ticketer]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of active schedules
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get(
  "/my-active",
  verifyToken,
  verifyRole(["ticketer"]),
  async (req, res) => {
    try {
      const email = req.user.email;

      const [rows] = await db.query(
        `SELECT * FROM schedule WHERE assignedTicketer=? ORDER BY Id DESC`,
        [email]
      );

      res.json(rows);
    } catch (err) {
      res.status(500).json(err);
    }
  }
);

/* ==========================
   PRINT TICKETS
========================== */
/**
 * @swagger
 * /api/ticketer/print/{id}:
 *   post:
 *     summary: Print ticket(s) for a schedule
 *     tags: [Ticketer]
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
 *             properties:
 *               quantity:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       200:
 *         description: Tickets printed successfully
 *       400:
 *         description: Not enough remaining seats
 *       404:
 *         description: Schedule not found
 */
router.post(
  "/print/:id",
  verifyToken,
  verifyRole(["ticketer"]),
  async (req, res) => {
    try {
      const scheduleId = req.params.id;
      const quantity = Number(req.body.quantity) || 1;

      const [rows] = await db.query(
        `SELECT * FROM schedule WHERE id=?`,
        [scheduleId]
      );

      if (rows.length === 0)
        return res.status(404).json({ message: "Schedule not found" });

      const schedule = rows[0];
      const remainingSeats = schedule.seatCapacity - schedule.soldSeats;

      if (quantity > remainingSeats)
        return res.status(400).json({ message: `Only ${remainingSeats} seats remaining` });

      const newSoldSeats = schedule.soldSeats + quantity;

      await db.query(
        `UPDATE schedule SET soldSeats=? WHERE id=?`,
        [newSoldSeats, scheduleId]
      );

      if (newSoldSeats >= schedule.seatCapacity) {
        await db.query(
          `UPDATE schedule SET status='COMPLETED' WHERE id=?`,
          [scheduleId]
        );
      }

      res.json({
        success: true,
        quantity,
        soldSeats: newSoldSeats,
        message: "Tickets printed successfully"
      });

    } catch (err) {
      res.status(500).json(err);
    }
  }
);

/* ==========================
   REPRINT
========================== */

/**
 * @swagger
 * /api/ticketer/reprint/{id}:
 *   post:
 *     summary: Reprint previously sold tickets
 *     tags: [Ticketer]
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
 *             properties:
 *               quantity:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       200:
 *         description: Tickets reprinted successfully
 *       400:
 *         description: Invalid quantity
 *       404:
 *         description: Schedule not found
 */
router.post(
  "/reprint/:id",
  verifyToken,
  verifyRole(["ticketer"]),
  async (req, res) => {
    try {
      const scheduleId = req.params.id;
      const quantity = Number(req.body.quantity) || 1;

      const [rows] = await db.query(
        `SELECT * FROM schedule WHERE id=?`,
        [scheduleId]
      );

      if (rows.length === 0)
        return res.status(404).json({ message: "Schedule not found" });

      const schedule = rows[0];

      if (quantity > schedule.soldSeats)
        return res.status(400).json({ message: "Not enough sold tickets" });

      await db.query(
        `UPDATE schedule SET reprintedTickets = reprintedTickets + ? WHERE id=?`,
        [quantity, scheduleId]
      );

      res.json({
        success: true,
        message: "Reprinted successfully"
      });

    } catch (err) {
      res.status(500).json(err);
    }
  }
);

/* ==========================
   CHECKOUT
========================== */

/**
 * @swagger
 * /api/ticketer/checked/{id}:
 *   post:
 *     summary: Mark a schedule as completed
 *     tags: [Ticketer]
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
 *       404:
 *         description: Schedule not found
 */
router.post(
  "/checked/:id",
  verifyToken,
  verifyRole(["ticketer"]),
  async (req, res) => {
    try {
      await db.query(
        `UPDATE schedule SET status='COMPLETED' WHERE id=?`,
        [req.params.id]
      );

      res.json({ success: true, message: "CheckedOut" });
    } catch (err) {
      res.status(500).json(err);
    }
  }
);

/* ==========================
   SUBMIT TO FINANCE
========================== */

/**
 * @swagger
 * /api/ticketer/submit-finance/{id}:
 *   post:
 *     summary: Submit ticket sales to finance
 *     tags: [Ticketer]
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
 *               - submissionType
 *             properties:
 *               submissionType:
 *                 type: string
 *                 enum:
 *                   - CASH
 *                   - CREDIT
 *               returnedTickets:
 *                 type: integer
 *                 example: 0
 *     responses:
 *       200:
 *         description: Submitted to finance successfully
 *       404:
 *         description: Schedule not found
 */
router.post(
  "/submit-finance/:id",
  verifyToken,
  verifyRole(["ticketer"]),
  async (req, res) => {
    try {
      const scheduleId = req.params.id;
      const email = req.user.email;

      const { submissionType, returnedTickets = 0 } = req.body;

      const [schedule] = await db.query(
        `SELECT soldSeats, seatCapacity, totalPrice FROM schedule WHERE id=?`,
        [scheduleId]
      );

      if (schedule.length === 0)
        return res.status(404).json({ message: "Schedule not found" });

      const sold = schedule[0].soldSeats;
      const totalAmount = sold * schedule[0].totalPrice;

      const cashAmount = submissionType === "CASH" ? totalAmount : 0;

      await db.query(
        `INSERT INTO finance_report
        (scheduleId, soldTickets, remainingTickets, totalAmount, cashAmount, returnedTickets, submissionType, submittedBy)
        VALUES (?,?,?,?,?,?,?,?)`,
        [
          scheduleId,
          sold,
          schedule[0].seatCapacity - sold,
          totalAmount,
          cashAmount,
          returnedTickets,
          submissionType,
          email
        ]
      );

      await db.query(
        `UPDATE schedule SET status='PENDING' WHERE id=?`,
        [scheduleId]
      );

      res.json({
        success: true,
        message: "Submitted to finance"
      });

    } catch (err) {
      res.status(500).json(err);
    }
  }
);

/* ==========================
   HISTORY
========================== */

/**
 * @swagger
 * /api/ticketer/history:
 *   get:
 *     summary: Get finance submission history of the logged-in ticketer
 *     tags: [Ticketer]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Finance report history
 *       401:
 *         description: Unauthorized
 */
router.get(
  "/history",
  verifyToken,
  verifyRole(["ticketer"]),
  async (req, res) => {
    try {
      const [rows] = await db.query(
        `SELECT * FROM finance_report WHERE submittedBy=? ORDER BY reportId DESC`,
        [req.user.email]
      );

      res.json(rows);
    } catch (err) {
      res.status(500).json(err);
    }
  }
);

/* ==========================
   CASHIER LIST
========================== */

/**
 * @swagger
 * /api/ticketer/cashier/{station}:
 *   get:
 *     summary: Get finance users by station
 *     tags: [Ticketer]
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
 *         description: List of finance users
 *       500:
 *         description: Server error
 */

router.get("/cashier/:station", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT * FROM user WHERE station=? AND role='finance' ORDER BY id DESC`,
      [req.params.station]
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * @swagger
 * /api/ticketer/request-approval/{id}:
 *   put:
 *     summary: Request finance approval for a completed schedule
 *     tags: [Ticketer]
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
 *               - cashier
 *             properties:
 *               cashier:
 *                 type: string
 *                 description: Finance user's email
 *               returnedTicket:
 *                 type: integer
 *                 example: 0
 *     responses:
 *       200:
 *         description: Approval request sent successfully
 *       400:
 *         description: Invalid request
 *       404:
 *         description: Schedule not found
 *       500:
 *         description: Server error
 */
router.put(
  "/request-approval/:id",
  verifyToken, verifyRole(["ticketer"]),
  async (req, res) => {
    try {
      const scheduleId = req.params.id;

      const returnedTicket = Number(req.body.returnedTicket) || 0;
      const cashier = req.body.cashier;

      // Validate cashier
      if (!cashier) {
        return res.status(400).json({
          message: "Please select a finance user."
        });
      }

      // Get schedule
      const [rows] = await db.query(
        `SELECT soldSeats
         FROM schedule
         WHERE id = ?`,
        [scheduleId]
      );

      if (rows.length === 0) {
        return res.status(404).json({
          message: "Schedule not found."
        });
      }

      if (returnedTicket < 0) {
        return res.status(400).json({
          message: "Returned tickets cannot be negative."
        });
      }

      if (returnedTicket > rows[0].soldSeats) {
        return res.status(400).json({
          message: "Returned tickets cannot exceed sold tickets."
        });
      }

      // Update schedule
      await db.query(
        `UPDATE schedule
         SET
            cashier = ?,
            returnedTicket = ?,
            status = 'PENDDING'
         WHERE id = ?`,
        [
          cashier,
          returnedTicket,
          scheduleId
        ]
      );

      res.json({
        success: true,
        message: "Approval request sent successfully."
      });

    } catch (err) {
      console.error(err);

      res.status(500).json({
        success: false,
        message: "Server error."
      });
    }
  }
);
module.exports = router;