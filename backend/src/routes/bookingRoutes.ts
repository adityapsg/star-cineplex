
import { Router } from "express";
import {
  createBooking,
  getBooking,
  getCustomerBookings
} from "../controllers/bookingController";

const router = Router();

// Create a booking
router.post("/", createBooking);

// Retrieve all bookings for a customer
router.get("/phone/:phone", getCustomerBookings);

// Retrieve one booking using its booking number
router.get("/:bookingNumber", getBooking);

export default router;
