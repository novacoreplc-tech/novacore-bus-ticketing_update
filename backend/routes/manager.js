const express = require("express");
const bcrypt = require("bcrypt");
const router = express.Router();
const db = require("../config/db");
const {  verifyToken, verifyRole,} = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   name: Manager
 *   description: Manager operations for users, routes, prices, and password management
 */

/**
 * @swagger
 * /api/manager/users/{role}:
 *   get:
 *     summary: Get users by role
 *     tags: [Manager]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: role
 *         required: true
 *         schema:
 *           type: string
 *         example: getter
 *     responses:
 *       200:
 *         description: List of users
 */
router.get("/users/:role",  verifyToken, verifyRole(["manager"]),
  async (req, res) => {
  try {
    const { role } = req.params;

    const [users] = await db.query(
      `
      SELECT id, firstName, lastName, email, phoneNumber, role
      FROM user
      WHERE role = ?
      ORDER BY id DESC
      `,
      [role]
    );

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADD USER
/**
 * @swagger
 * /api/manager/users:
 *   post:
 *     summary: Add a new user
 *     tags: [Manager]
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
 *               - role
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *               phoneNumber:
 *                 type: string
 *               password:
 *                 type: string
 *               station:
 *                 type: string
 *               role:
 *                 type: string
 *     responses:
 *       200:
 *         description: User added successfully
 */
router.post("/users",  verifyToken, verifyRole(["manager"]),
  async (req, res) => {
  try {
    const { firstName, lastName, email, phoneNumber, password, station, role } = req.body;

    if (!firstName || !lastName || !email || !password || !role) {
      return res.status(400).json({ message: "All required fields must be filled" });
    }

    const [existing] = await db.query(
      "SELECT id FROM user WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      `
      INSERT INTO user (firstName, lastName, email, phoneNumber, password, station, role)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [firstName, lastName, email, phoneNumber, hashedPassword, station, role]
    );

    res.json({ success: true, message: "User Added Successfully", id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE USER
/**
 * @swagger
 * /api/manager/users/{id}:
 *   put:
 *     summary: Update user
 *     tags: [Manager]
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
 *               email:
 *                 type: string
 *               phoneNumber:
 *                 type: string
 *     responses:
 *       200:
 *         description: User updated successfully
 */
router.put("/users/:id",  verifyToken, verifyRole(["manager"]),
  async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, email, phoneNumber } = req.body;

    await db.query(
      `
      UPDATE user
      SET firstName = ?, lastName = ?, email = ?, phoneNumber = ?
      WHERE id = ?
      `,
      [firstName, lastName, email, phoneNumber, id]
    );

    res.json({ success: true, message: "User Updated Successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE USER
/**
 * @swagger
 * /api/manager/users/{id}:
 *   delete:
 *     summary: Delete user
 *     tags: [Manager]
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
 *         description: User deleted successfully
 */

router.delete("/users/:id",  verifyToken, verifyRole(["manager"]),
  async (req, res) => {
  try {
    const { id } = req.params;

    await db.query("DELETE FROM user WHERE id = ?", [id]);

    res.json({ success: true, message: "User Deleted Successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =========================================================
   ROUTE MANAGEMENT (NEW)
========================================================= */

// GET ROUTES

/**
 * @swagger
 * /api/manager/routes/{station}:
 *   get:
 *     summary: Get routes by station
 *     tags: [Manager]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: station
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of routes
 */
router.get("/routes/:station",  verifyToken, verifyRole(["manager"]),
  async (req, res) => {
  try { 
    const { station } = req.params;
     const [routes] = await db.query(
      "SELECT * FROM route WHERE source = ? ORDER BY id DESC",
      [station]
    );
    res.json(routes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADD ROUTE
/**
 * @swagger
 * /api/manager/routes:
 *   post:
 *     summary: Add a route
 *     tags: [Manager]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - destinationName
 *               - DestinationRegion
 *               - Distance
 *               - source
 *               - creator
 *             properties:
 *               destinationName:
 *                 type: string
 *               DestinationRegion:
 *                 type: string
 *               Distance:
 *                 type: number
 *               source:
 *                 type: string
 *               creator:
 *                 type: string
 *     responses:
 *       200:
 *         description: Route added successfully
 */

router.post("/routes",  verifyToken, verifyRole(["manager"]),
  async (req, res) => {
  try {
    const { destinationName, DestinationRegion, Distance,source, creator } = req.body;

    await db.query(
      `
      INSERT INTO route (destinationName, DestinationRegion, Distance,source, creator)
      VALUES (?, ?, ?, ?, ?)
      `,
      [destinationName, DestinationRegion, Distance,source, creator]
    );

    res.json({ success: true, message: "Route Added Successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE ROUTE

/**
 * @swagger
 * /api/manager/routes/{name}:
 *   put:
 *     summary: Update a route
 *     tags: [Manager]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Destination name
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               DestinationRegion:
 *                 type: string
 *               Distance:
 *                 type: number
 *     responses:
 *       200:
 *         description: Route updated successfully
 */
router.put("/routes/:name",  verifyToken, verifyRole(["manager"]),
  async (req, res) => {
  try {
    const { name } = req.params;
    const { DestinationRegion, Distance } = req.body;

    await db.query(
      `
      UPDATE route
      SET DestinationRegion = ?, Distance = ?
      WHERE destinationName = ?
      `,
      [DestinationRegion, Distance, name]
    );

    res.json({ success: true, message: "Route Updated Successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE ROUTE

/**
 * @swagger
 * /api/manager/routes/{id}:
 *   delete:
 *     summary: Delete a route
 *     tags: [Manager]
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
 *         description: Route deleted successfully
 */
router.delete("/routes/:id",  verifyToken, verifyRole(["manager"]),
  async (req, res) => {
  try {
    const { id } = req.params;

    await db.query("DELETE FROM route WHERE id = ?", [id]);

    res.json({ success: true, message: "Route Deleted Successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =========================================================
   PRICE MANAGEMENT (NEW)
========================================================= */

// GET PRICES
// ================= PRICE MANAGEMENT =================

// GET ALL PRICES

/**
 * @swagger
 * /api/manager/prices:
 *   get:
 *     summary: Get all prices
 *     tags: [Manager]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of prices
 */

router.get("/prices",  verifyToken, verifyRole(["manager"]),
  async (req, res) => {
  try {
    const [prices] = await db.query(
      "SELECT * FROM price ORDER BY id DESC"
    );

    res.json(prices);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

// ADD PRICE

/**
 * @swagger
 * /api/manager/prices:
 *   post:
 *     summary: Add a new price
 *     tags: [Manager]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - totalPrice
 *               - Destination
 *               - VehicleLevel
 *               - Creator
 *             properties:
 *               totalPrice:
 *                 type: number
 *               Destination:
 *                 type: string
 *               VehicleLevel:
 *                 type: string
 *               Creator:
 *                 type: string
 *     responses:
 *       200:
 *         description: Price added successfully
 */

router.post("/prices",  verifyToken, verifyRole(["manager"]),
  async (req, res) => {
  try {
    const {
      totalPrice,
      Destination,
      VehicleLevel,
      Creator,
    } = req.body;

    const total = parseFloat(totalPrice);

    const serviceCharge = (
      total * 0.017
    ).toFixed(2);

    const tariff = (
      total - serviceCharge
    ).toFixed(2);

    const [result] = await db.query(
      `
      INSERT INTO price
      (
        totalPrice,
        tariff,
        serviceCharge,
        Destination,
        VehicleLevel,
        Creator
      )
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        total,
        tariff,
        serviceCharge,
        Destination,
        VehicleLevel,
        Creator,
      ]
    );

    res.json({
      success: true,
      id: result.insertId,
      message: "Price Added Successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

// UPDATE PRICE

/**
 * @swagger
 * /api/manager/prices/{id}:
 *   put:
 *     summary: Update a price
 *     tags: [Manager]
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
 *               - totalPrice
 *               - VehicleLevel
 *             properties:
 *               totalPrice:
 *                 type: number
 *               VehicleLevel:
 *                 type: string
 *     responses:
 *       200:
 *         description: Price updated successfully
 */
router.put("/prices/:id",  verifyToken, verifyRole(["manager"]),
  async (req, res) => {
  try {
    const { id } = req.params;

    const {
      totalPrice,
      VehicleLevel,
    } = req.body;

    const total = parseFloat(totalPrice);

    const serviceCharge = (
      total * 0.017
    ).toFixed(2);

    const tariff = (
      total - serviceCharge
    ).toFixed(2);

    await db.query(
      `
      UPDATE price
      SET
        totalPrice = ?,
        tariff = ?,
        serviceCharge = ?,
        VehicleLevel = ?
      WHERE id = ?
      `,
      [
        total,
        tariff,
        serviceCharge,
        VehicleLevel,
        id,
      ]
    );

    res.json({
      success: true,
      message: "Price Updated Successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

// DELETE PRICE

/**
 * @swagger
 * /api/manager/prices/{id}:
 *   delete:
 *     summary: Delete a price
 *     tags: [Manager]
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
 *         description: Price deleted successfully
 */
router.delete("/prices/:id",  verifyToken, verifyRole(["manager"]),
  async (req, res) => {
  try {
    await db.query(
      "DELETE FROM price WHERE id = ?",
      [req.params.id]
    );

    res.json({
      success: true,
      message: "Price Deleted Successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});


// Reset manager password

/**
 * @swagger
 * /api/manager/reset-password/{id}:
 *   put:
 *     summary: Reset user password
 *     tags: [Manager]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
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
 *                 format: password
 *                 example: NewPassword123
 *     responses:
 *       200:
 *         description: Password reset successfully
 *       400:
 *         description: Password is required
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       500:
 *         description: Internal server error
 */
router.put("/reset-password/:id",  verifyToken, verifyRole(["manager"]),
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
    console.log(err);
    res.status(500).json(err);
  }
});

module.exports = router;