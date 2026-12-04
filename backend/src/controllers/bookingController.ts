import type { Request, Response } from "express";
import {
  getBookingByNumber,
  getBookingsByPhone
} from "../services/bookingService";
import {
  normalizePhone
} from "../utils/bookingUtils";

export const getBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const bookingNumber = String(req.params.bookingNumber);
    const booking = await getBookingByNumber(bookingNumber);

    if (!booking) {
      res.status(404).json({
        success: false,
        message: "Booking not found."
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    console.error("Get booking error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve booking."
    });
  }
};

export const getCustomerBookings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const phone = normalizePhone(String(req.params.phone));

    if (!/^\+?\d{7,15}$/.test(phone)) {
      res.status(400).json({
        success: false,
        message: "Enter a valid phone number."
      });
      return;
    }

    const bookings = await getBookingsByPhone(phone);

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    console.error("Get customer bookings error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve customer bookings."
    });
  }
};