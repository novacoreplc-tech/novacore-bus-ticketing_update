const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();

const {  verifyToken, verifyRole,} = require("../middleware/auth");
const JWT_SECRET = process.env.JWT_SECRET || "secretkey";

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: Authentication and password management APIs
 */

// ================= LOGIN =================

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login a user
 *     description: Authenticate a user using email and password and return a JWT token.
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@gmail.com
 *               password:
 *                 type: string
 *                 example: Password123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 token:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     email:
 *                       type: string
 *                     role:
 *                       type: string
 *                     firstName:
 *                       type: string
 *                     lastName:
 *                       type: string
 *                     station:
 *                       type: integer
 *       400:
 *         description: Email and password are required
 *       401:
 *         description: Invalid password
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.post("/login", async (req, res) => {

  try {

    const { email, password } = req.body;


    if (!email || !password) {

      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });

    }


    const [users] = await db.query(
      "SELECT * FROM user WHERE email = ?",
      [email]
    );


    if (users.length === 0) {

      return res.status(404).json({
        success: false,
        message: "User not found",
      });

    }


    const user = users[0];


    // ===============================
    // ACTIVE USER CHECK
    // ===============================

    if (user.active !== "yes") {

      return res.status(403).json({
        success: false,
        message: "Your account is disabled. Contact administrator.",
      });

    }



    const isMatch = await bcrypt.compare(
      password,
      user.password
    );


    if (!isMatch) {

      return res.status(401).json({
        success: false,
        message: "Invalid password",
      });

    }



    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        station: user.station,
      },
      JWT_SECRET,
      {
        expiresIn: "1d"
      }
    );



    res.json({

      success: true,

      token,

      user: {

        id: user.id,

        email: user.email,

        role: user.role,

        firstName: user.firstName,

        lastName: user.lastName,

        station: user.station,

        active: user.active

      }

    });



  } catch (err) {


    console.error("Login Error:", err);


    res.status(500).json({

      success: false,

      message: "Server error",

    });


  }

});
/**
 * @swagger
 * /api/auth/reset-password/{email}:
 *   put:
 *     summary: Reset user password
 *     description: Update the password of a user using their email address.
 *     tags: [Authentication]
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *         description: User email address
 *         example: admin@gmail.com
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
 *       400:
 *         description: Password is required
 *       500:
 *         description: Internal server error
 */
router.put("/reset-password/:email",  verifyToken, async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        message: "Password is required",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
      "UPDATE user SET password=? WHERE email=?",
      [hashedPassword, req.params.email]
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