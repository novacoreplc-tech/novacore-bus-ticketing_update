const express = require("express");
const router = express.Router();

const db = require("../config/db");
const { verifyToken, verifyRole } = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   name: Finance
 *   description: Finance operations for schedule approval and payments
 */

/**
 * @swagger
 * /api/finance/All:
 *   get:
 *     summary: Get all schedules
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all schedules
 *       500:
 *         description: Server error
 */
router.get(
  "/All",
  verifyToken,
  verifyRole(["finance"]),
  async (req, res) => {
    try {
      const [rows] = await db.query(`
        SELECT *
        FROM schedule
        ORDER BY Id DESC
      `);

      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json(err);
    }
  }
);

/**
 * @swagger
 * /api/finance/pending:
 *   get:
 *     summary: Get pending schedules
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of pending schedules
 */
router.get(
  "/pending",
  verifyToken,
  verifyRole(["finance"]),
  async (req, res) => {
    try {
      const [rows] = await db.query(`
        SELECT *
        FROM schedule
        WHERE status='PENDDING'
        ORDER BY Id DESC
      `);

      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json(err);
    }
  }
);

/**
 * @swagger
 * /api/finance/checkout/{id}:
 *   put:
 *     summary: Check out a schedule
 *     description: Marks a schedule as CHECKEDOUT.
 *     tags: [Finance]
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
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Schedule not found
 *       500:
 *         description: Server error
 */

router.put(
  "/checkout/:id",
  verifyToken,
  verifyRole(["finance"]),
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
/**
 * @swagger
 * /api/finance/approve/{id}:
 *   put:
 *     summary: Approve a schedule (mark as paid)
 *     tags: [Finance]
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
 *         description: Schedule approved successfully
 *       500:
 *         description: Server error
 */
router.put(
  "/approve/:id",
  verifyToken,
  verifyRole(["finance"]),
  async (req, res) => {
    try {
      await db.query(
        `
        UPDATE schedule
        SET
          status='PAID',
          approvedBy=?,
          approvedDate=NOW()
        WHERE id=?
        `,
        [req.user.email, req.params.id]
      );

      res.json({
        message: "Schedule approved successfully."
      });

    } catch (err) {
      res.status(500).json(err);
    }
  }
);

/**
 * @swagger
 * /api/finance/reject/{id}:
 *   put:
 *     summary: Reject a schedule
 *     description: Rejects a schedule and changes its status back to CHECKEDOUT.
 *     tags: [Finance]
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
 *         description: Schedule rejected successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Schedule not found
 *       500:
 *         description: Server error
 */
router.put(
  "/reject/:id",
  verifyToken,
  verifyRole(["finance"]),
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
        message: "Schedule rejected successfully."
      });

    } catch (err) {
      res.status(500).json(err);
    }
  }
);
/**
 * @swagger
 * /api/finance/paid:
 *   get:
 *     summary: Get all paid schedules
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of paid schedules
 */
router.get(
  "/paid",
  verifyToken,
  verifyRole(["finance"]),
  async (req, res) => {
    try {
      const [rows] = await db.query(`
        SELECT *
        FROM schedule
        WHERE status='PAID'
        ORDER BY Id DESC
      `);

      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json(err);
    }
  }
);

module.exports = router;