
import { Router } from "express";

import {
  createOrder,
  verifyOrderPayment,
} from "../controllers/paymentController";

import {
  optionalAuth,
} from "../middleware/authMiddleware";

const router = Router();

// Registered and guest users can create payment orders.
router.post("/order", optionalAuth, createOrder);

// Registered and guest users can verify payments.
router.post("/verify", optionalAuth, verifyOrderPayment);

export default router;
