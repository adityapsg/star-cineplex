
import pool from "../config/database";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing.");
}

export interface AuthUser {
  userId: number;
  fullName: string;
  email: string;
  phone: string;
}

function generateToken(user: AuthUser) {
  return jwt.sign(
    {
      userId: user.userId,
      email: user.email,
    },
    JWT_SECRET!,
    { expiresIn: "7d" }
  );
}

export async function registerUser(input: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}) {
  const email = input.email.trim().toLowerCase();

  const existing = await pool.query(
    `SELECT user_id FROM users WHERE email = $1`,
    [email]
  );

  if (existing.rows.length > 0) {
    throw new Error("An account with this email already exists.");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  const result = await pool.query(
    `INSERT INTO users
      (full_name, email, phone, password_hash)
     VALUES ($1, $2, $3, $4)
     RETURNING user_id, full_name, email, phone`,
    [
      input.fullName.trim(),
      email,
      input.phone,
      passwordHash,
    ]
  );

  const row = result.rows[0];

  const user: AuthUser = {
    userId: Number(row.user_id),
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
  };

  return {
    user,
    token: generateToken(user),
  };
}

export async function loginUser(
  email: string,
  password: string
) {
  const result = await pool.query(
    `SELECT
       user_id,
       full_name,
       email,
       phone,
       password_hash
     FROM users
     WHERE email = $1`,
    [email.trim().toLowerCase()]
  );

  if (result.rows.length === 0) {
    throw new Error("Invalid email or password.");
  }

  const row = result.rows[0];

  const validPassword = await bcrypt.compare(
    password,
    row.password_hash
  );

  if (!validPassword) {
    throw new Error("Invalid email or password.");
  }

  const user: AuthUser = {
    userId: Number(row.user_id),
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
  };

  return {
    user,
    token: generateToken(user),
  };
}

export async function getUserById(userId: number) {
  const result = await pool.query(
    `SELECT user_id, full_name, email, phone
     FROM users
     WHERE user_id = $1`,
    [userId]
  );

  if (!result.rows.length) {
    return null;
  }

  const row = result.rows[0];

  return {
    userId: Number(row.user_id),
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
  };
}
