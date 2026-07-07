const express = require("express");
const db = require("../config/db");
const bcrypt = require("bcrypt");

// ✅ IMPORTANT: only ONE import
const { verifyToken,verifyRole } = require("../middleware/auth");

const router = express.Router();

/* =========================================
   DASHBOARD (ADMIN ONLY)
========================================= */
/**
 * @swagger
 * /api/admin/dashboard:
 *   get:
 *     summary: Get admin dashboard data
 *     tags:
 *       - Admin
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get(
  "/dashboard",
  verifyToken,verifyRole(["admin"]),
  async (req, res) => {
    try {
      const [stations] = await db.query(`
        SELECT s.*, u.firstName AS creatorName
        FROM station s
        LEFT JOIN user u ON s.creator = u.id
      `);

      const [managers] = await db.query(`
        SELECT id, firstName, lastName, email, phoneNumber
        FROM user
        WHERE role='manager'
      `);

      res.json({ stations, managers });

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/* =========================================
   STATIONS (ADMIN ONLY)
========================================= */

// GET ALL STATIONS
/**
 * @swagger
 * /api/admin/stations:
 *   get:
 *     summary: Get all stations
 *     tags:
 *       - Stations
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of stations
 */

router.get(
  "/stations",
  verifyToken,verifyRole(["admin"]),
  async (req, res) => {
    try {
      const [stations] = await db.query(`
        SELECT *
        FROM station
        ORDER BY id DESC
      `);

      res.json(stations);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// CREATE STATION
/**
 * @swagger
 * /api/admin/stations:
 *   post:
 *     summary: Create a new station
 *     tags:
 *       - Stations
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - stationName
 *               - Region
 *             properties:
 *               stationName:
 *                 type: string
 *                 example: Addis Ababa
 *               Region:
 *                 type: string
 *                 example: Addis Ababa
 *     responses:
 *       200:
 *         description: Station created successfully
 */

router.post(
  "/stations",
  verifyToken,verifyRole(["admin"]),
  async (req, res) => {
    try {
      const { stationName, Region } = req.body;

      const [result] = await db.query(
        `INSERT INTO station (stationName, Region) VALUES (?, ?)`,
        [stationName, Region]
      );

      res.json({ success: true, id: result.insertId });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// UPDATE STATION
/**
 * @swagger
 * /api/admin/stations/{id}:
 *   put:
 *     summary: Update a station
 *     tags:
 *       - Stations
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
 *               stationName:
 *                 type: string
 *               Region:
 *                 type: string
 *     responses:
 *       200:
 *         description: Station updated successfully
 */

router.put(
  "/stations/:id",
  verifyToken,verifyRole(["admin"]),
  async (req, res) => {
    try {
      const { stationName, Region } = req.body;

      await db.query(
        `UPDATE station SET stationName=?, Region=? WHERE id=?`,
        [stationName, Region, req.params.id]
      );

      res.json({ message: "Station Updated" });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// DELETE STATION
/**
 * @swagger
 * /api/admin/stations/{id}:
 *   delete:
 *     summary: Delete a station
 *     tags:
 *       - Stations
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
 *         description: Station deleted successfully
 */

router.delete(
  "/stations/:id",
  verifyToken,verifyRole(["admin"]),
  async (req, res) => {
    try {
      await db.query(`DELETE FROM station WHERE id=?`, [req.params.id]);
      res.json({ message: "Station Deleted" });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/* =========================================
   MANAGERS (ADMIN ONLY)
========================================= */

// GET ALL MANAGERS
/**
 * @swagger
 * /api/admin/managers:
 *   get:
 *     summary: Get all managers
 *     tags:
 *       - Managers
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of managers
 */

router.get(
  "/managers",
  verifyToken,verifyRole(["admin"]),
  async (req, res) => {
    try {
      const [managers] = await db.query(`
        SELECT *
        FROM user
        WHERE role='manager'
        ORDER BY id DESC
      `);

      res.json(managers);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: Get all users
 *     tags:
 *       - Admin
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all users
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */

router.get(
  "/users",
  verifyToken,verifyRole(["admin"]),
  async (req, res) => {
    try {
      const [users] = await db.query(`
        SELECT *
        FROM user
        ORDER BY id DESC
      `);

      res.json(users);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/**
 * @swagger
 * /api/admin/route:
 *   get:
 *     summary: Get all routes
 *     tags:
 *       - Admin
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all routes
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */

router.get(
  "/route",
  verifyToken,verifyRole(["admin"]),
  async (req, res) => {
    try {
      const [route] = await db.query(`
        SELECT *
        FROM route
        ORDER BY id DESC
      `);

      res.json(route);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/**
 * @swagger
 * /api/admin/vehicle:
 *   get:
 *     summary: Get all vehicles
 *     tags:
 *       - Admin
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all vehicles
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */


router.get(
  "/vehicle",
  verifyToken,verifyRole(["admin"]),
  async (req, res) => {
    try {
      const [vehicle] = await db.query(`
        SELECT *
        FROM vehicle
        ORDER BY id DESC
      `);

      res.json(vehicle);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/**
 * @swagger
 * /api/admin/ticket:
 *   get:
 *     summary: Get total number of sold tickets
 *     tags:
 *       - Admin
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Total tickets sold
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalTickets:
 *                   type: integer
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */

router.get(
  "/ticket",
  verifyToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const [result] = await db.query(`
        SELECT
          COALESCE(SUM(soldSeats), 0) AS totalTickets
        FROM schedule
      `);

      res.json(result[0]);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/**
 * @swagger
 * /api/admin/revenue:
 *   get:
 *     summary: Get total system revenue
 *     tags:
 *       - Admin
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Total revenue
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalRevenues:
 *                   type: number
 *                   format: float
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get(
  "/revenue",
  verifyToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const [revenue] = await db.query(`
        SELECT
          COALESCE(SUM(soldSeats * totalPrice * 0.0173), 0) AS totalRevenues
        FROM schedule
      `);

      res.json(revenue[0]);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);
// CREATE MANAGER
/**
 * @swagger
 * /api/admin/managers:
 *   post:
 *     summary: Create a manager
 *     tags:
 *       - Managers
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - email
 *               - password
 *               - phoneNumber
 *               - stationId
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: John
 *               lastName:
 *                 type: string
 *                 example: Doe
 *               email:
 *                 type: string
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 example: Password123
 *               phoneNumber:
 *                 type: string
 *                 example: "0912345678"
 *               stationId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       200:
 *         description: Manager created successfully
 */

router.post(
  "/managers",
  verifyToken,verifyRole(["admin"]),
  async (req, res) => {
    try {
      const { firstName, lastName, email, password, phoneNumber, station } = req.body;

      const hashed = await bcrypt.hash(password, 10);

      await db.query(
        `INSERT INTO user (firstName, lastName, email, password, phoneNumber, station, role)
         VALUES (?, ?, ?, ?, ?, ?, 'manager')`,
        [firstName, lastName, email, hashed, phoneNumber, station]
      );

      res.json({ message: "Manager Created" });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// UPDATE MANAGER
/**
 * @swagger
 * /api/admin/managers/{id}:
 *   put:
 *     summary: Update manager information
 *     tags:
 *       - Managers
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
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               phoneNumber:
 *                 type: string
 *     responses:
 *       200:
 *         description: Manager updated successfully
 */

router.put(
  "/managers/:id",
  verifyToken,
  verifyRole(["admin"]),
  async (req, res) => {

    try {

      const {
        firstName,
        lastName,
        email,
        phoneNumber,
        station
      } = req.body;


      await db.query(
        `
        UPDATE user 
        SET 
          firstName = ?, 
          lastName = ?, 
          email = ?, 
          phoneNumber = ?,
          station = ?
        WHERE id = ?
        `,
        [
          firstName,
          lastName,
          email,
          phoneNumber,
          station,
          req.params.id
        ]
      );


      res.json({
        message: "Manager Updated Successfully"
      });


    } catch (err) {

      console.log(err);

      res.status(500).json({
        message: err.message
      });

    }

  }
);

// DELETE MANAGER
/**
 * @swagger
 * /api/admin/managers/{id}:
 *   delete:
 *     summary: Delete a manager
 *     tags:
 *       - Managers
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
 *         description: Manager deleted successfully
 */

router.delete(
  "/managers/:id",
  verifyToken,verifyRole(["admin"]),
  async (req, res) => {
    try {
      await db.query(`DELETE FROM user WHERE id=?`, [req.params.id]);

      res.json({ message: "Manager Deleted" });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// RESET PASSWORD
/**
 * @swagger
 * /api/admin/reset-password/{id}:
 *   put:
 *     summary: Reset a user's password
 *     tags:
 *       - Managers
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
 *             required:
 *               - password
 *             properties:
 *               password:
 *                 type: string
 *                 example: NewPassword123
 *     responses:
 *       200:
 *         description: Password reset successfully
 */

router.put(
  "/reset-password/:id",
  verifyToken,verifyRole(["admin"]),
  async (req, res) => {
    try {
      const { password } = req.body;

      if (!password) {
        return res.status(400).json({
          message: "Password is required",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      await db.query(
        "UPDATE user SET password=? WHERE id=?",
        [hashedPassword, req.params.id]
      );

      res.json({
        message: "Password reset successfully",
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

module.exports = router;