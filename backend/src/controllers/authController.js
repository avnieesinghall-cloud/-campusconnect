const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");

function createToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.sign(
    { sub: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "8h" }
  );
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    studentId: user.student_id,
    role: user.role,
    status: user.status
  };
}

async function signup(req, res) {
  const { name, email, studentId, password } = req.body || {};

  if (
    typeof name !== "string" || !name.trim() ||
    typeof email !== "string" || !email.trim() ||
    typeof studentId !== "string" || !studentId.trim() ||
    typeof password !== "string" || password.length < 6
  ) {
    return res.status(400).json({
      message: "Please provide your name, email, student ID and a password of at least 6 characters."
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedStudentId = studentId.trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ message: "Please enter a valid email address." });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO users (name, email, student_id, password_hash, role)
       VALUES ($1, $2, $3, $4, 'student')
       RETURNING id, name, email, student_id, role, status`,
      [name.trim(), normalizedEmail, normalizedStudentId, passwordHash]
    );

    const user = result.rows[0];

    await client.query(
      "INSERT INTO student_profiles (user_id) VALUES ($1)",
      [user.id]
    );

    await client.query(
      `INSERT INTO activity_logs (actor_id, subject_user_id, action, description)
       VALUES ($1, $1, $2, $3)`,
      [user.id, "Student registered", "A new student account was created."]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      message: "Account created successfully. Please sign in.",
      user: publicUser(user)
    });
  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      return res.status(409).json({
        message: "This email or student ID is already registered."
      });
    }

    console.error("Signup failed:", error.message);
    return res.status(500).json({ message: "Unable to create your account." });
  } finally {
    client.release();
  }
}

async function login(req, res) {
  const { email, password } = req.body || {};
  const expectedRole = req.path === "/admin-login" ? "admin" : "student";

  if (
    typeof email !== "string" || !email.trim() ||
    typeof password !== "string" || !password
  ) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    const result = await pool.query(
      `SELECT id, name, email, student_id, password_hash, role, status
       FROM users
       WHERE lower(email) = lower($1)
       LIMIT 1`,
      [email.trim()]
    );

    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    if (user.role !== expectedRole) {
      return res.status(403).json({
        message: expectedRole === "admin"
          ? "This account does not have administrator access."
          : "Please use the administrator sign-in page."
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        message: "Your account is inactive. Please contact an administrator."
      });
    }

    const token = createToken(user);

    return res.json({
      message: "Login successful.",
      token,
      user: publicUser(user)
    });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ message: "Unable to sign in right now." });
  }
}

async function me(req, res) {
  return res.json({ user: publicUser(req.user) });
}

module.exports = { signup, login, me };