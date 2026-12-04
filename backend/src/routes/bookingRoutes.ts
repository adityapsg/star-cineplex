
import { Router } from "express";

import {
  getBooking,
  getCustomerBookings,
} from "../controllers/bookingController";

import {
  getMyBookings,
} from "../controllers/userBookingController";

import {
  authenticateToken,
} from "../middleware/authMiddleware";

const router = Router();

// Logged-in user's own confirmed tickets.
router.get("/my", authenticateToken, getMyBookings);

// Existing guest booking endpoints.
router.get("/phone/:phone", getCustomerBookings);
router.get("/:bookingNumber", getBooking);

export default router;
