const { pool } = require("../Database/Connection");
const { createTokenForUser } = require("../Service/JWT_Authentication.Service");
const { hashPassword, comparePassword } = require("../Utils/HashPassword");

//Function to get user profile using user_id
async function getCurrUser(req, res) {
  const { id } = req.user;

  try {
    const [user] = await pool.query(
      `select user_id, full_name, email, phone_no, created_at from users
        where user_id = ?`,
      [id],
    );

    return res.status(200).json({ user: user[0] });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

//Function to register new user
async function registerUser(req, res) {
  const { fullName, email, phoneNo, password } = req.body;

  if (!fullName || !email || !phoneNo || !password) {
    return res.status(422).json({
      message: "All fields are required",
    });
  }

  try {
    const hashedPassword = await hashPassword(password);

    const user = await pool.query(
      `INSERT INTO users (full_name, email, phone_no, password)
        VALUES (?, ?, ?, ?)`,
      [fullName, email, phoneNo, hashedPassword],
    );

    return res.status(201).json({
      message: "User created successfully",
      userId: user.insertId,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Email or phone number already registered",
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

//Function to login user
async function loginUser(req, res) {
  const { identifier, password } = req.body;

  if (!identifier || !password) {
    return res.status(422).json({
      message: "Both fields are required",
    });
  }

  try {
    const [rows] = await pool.query(
      `SELECT users.*, venue.venue_id
        FROM users
        LEFT JOIN venue ON users.user_id = venue.owned_by
        WHERE users.email = ? OR users.phone_no = ?`,
      [identifier, identifier],
    );

    const user = rows[0];
    console.log(user);

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const isUser = await comparePassword(password, user.password);

    if (!isUser) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const token = await createTokenForUser(user);

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "strict",
    });

    return res.status(200).json({
      message: "User logged in",
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

//Funciton to logout user
async function logOutUser(req, res) {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "strict",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
}

async function authUser(req, res) {
  if (req.user) {
    return res.status(200).json({ status: "Autharised", user: req.user });
  } else {
    return res.status(404).json({ status: "Unautharised user" });
  }
}

module.exports = { getCurrUser, registerUser, loginUser, logOutUser, authUser };
