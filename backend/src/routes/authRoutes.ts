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
  loginRateLimiter,
} from "../middleware/rateLimitMiddleware";

import {
  validateRegister,
  validateLogin,
} from "../validators/authValidators";

const router = Router();

// Registration with Express Validator
router.post("/register", validateRegister, register);

// Login: the first 5 requests per IP in 15 minutes are allowed.
// The 6th request receives HTTP 429 until the window resets.
router.post("/login", loginRateLimiter, validateLogin, login);

// Protected user profile
router.get("/me", authenticateToken, getProfile);

export default router;
