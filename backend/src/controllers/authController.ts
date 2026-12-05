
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
