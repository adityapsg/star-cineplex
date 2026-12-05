import { Router } from "express";

import {
  createOrder,
  verifyOrderPayment,
} from "../controllers/paymentController";

import {
  optionalAuth,
} from "../middleware/authMiddleware";

import {
  paymentOrderRateLimiter,
} from "../middleware/rateLimitMiddleware";

const router = Router();

// Registered and guest users can create payment orders.
// The first 5 requests per IP in 15 minutes are allowed.
// The 6th request receives HTTP 429 until the window resets.
router.post("/order", paymentOrderRateLimiter, optionalAuth, createOrder);

// Registered and guest users can verify payments.
router.post("/verify", optionalAuth, verifyOrderPayment);

export default router;
