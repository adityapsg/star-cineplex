
import { Router } from "express";

import {
  register,
  login,
  getProfile,
} from "../controllers/authController";

import {
  authenticateToken,
} from "../middleware/authMiddleware";

import {
  validateRegister,
  validateLogin,
} from "../validators/authValidators";

const router = Router();

// Registration with Express Validator
router.post("/register", validateRegister, register);

// Login with Express Validator
router.post("/login", validateLogin, login);

// Protected user profile
router.get("/me", authenticateToken, getProfile);

export default router;
