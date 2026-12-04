
import type { Request, Response } from "express";

import {
  registerUser,
  loginUser,
  getUserById,
} from "../services/authService";

import type {
  AuthenticatedRequest,
} from "../middleware/authMiddleware";

export async function register(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { fullName, email, phone, password } = req.body;

    if (
      typeof fullName !== "string" ||
      fullName.trim().length < 2 ||
      fullName.trim().length > 100
    ) {
      res.status(400).json({
        success: false,
        message: "Enter a valid full name.",
      });
      return;
    }

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Enter a valid email address.",
      });
      return;
    }

    if (
      typeof phone !== "string" ||
      !/^[6-9]\d{9}$/.test(phone)
    ) {
      res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit Indian mobile number.",
      });
      return;
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 72
    ) {
      res.status(400).json({
        success: false,
        message: "Password must contain 8 to 72 characters.",
      });
      return;
    }

    const result = await registerUser({
      fullName,
      email,
      phone,
      password,
    });

    res.status(201).json({
      success: true,
      message: "Registration successful.",
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    const duplicate =
      message.includes("already exists") ||
      (typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "23505");

    res.status(duplicate ? 409 : 500).json({
      success: false,
      message: duplicate
        ? "An account with this email already exists."
        : "Unable to register. Please try again.",
    });
  }
}

export async function login(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      res.status(400).json({
        success: false,
        message: "Enter your email and password.",
      });
      return;
    }

    const result = await loginUser(email, password);

    res.status(200).json({
      success: true,
      message: "Login successful.",
      data: result,
    });
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid email or password.",
    });
  }
}

export async function getProfile(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  try {
    const user = await getUserById(req.user!.userId);

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User account not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve profile.",
    });
  }
}
