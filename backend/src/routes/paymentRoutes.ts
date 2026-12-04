import { Router } from "express";
import {
  createOrder,
  verifyOrderPayment,
} from "../controllers/paymentController";

const router = Router();

router.post("/order", createOrder);
router.post("/verify", verifyOrderPayment);

export default router;