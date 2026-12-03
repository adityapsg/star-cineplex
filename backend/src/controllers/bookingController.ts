
import type { Request, Response } from "express";
import {
  createBooking as createBookingService,
  getBookingByNumber,
  getBookingsByPhone
} from "../services/bookingService";
import {
  BookingError,
  normalizePhone
} from "../utils/bookingUtils";

export const createBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      showId,
      customerName,
      phone,
      email,
      showSeatIds
    } = req.body;

    const parsedShowId = Number(showId);

    if (!Number.isInteger(parsedShowId) || parsedShowId <= 0) {
      throw new BookingError("A valid show ID is required.");
    }

    if (
      typeof customerName !== "string" ||
      customerName.trim().length < 2 ||
      customerName.trim().length > 100
    ) {
      throw new BookingError("Enter a valid customer name.");
    }

    if (typeof phone !== "string") {
      throw new BookingError("A valid phone number is required.");
    }

    const normalizedPhone = normalizePhone(phone);

    if (!/^\+?\d{7,15}$/.test(normalizedPhone)) {
      throw new BookingError("Enter a valid phone number.");
    }

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      throw new BookingError("Enter a valid email address.");
    }

    if (
      !Array.isArray(showSeatIds) ||
      showSeatIds.length === 0 ||
      showSeatIds.length > 8
    ) {
      throw new BookingError(
        "Select between 1 and 8 seats."
      );
    }

    const seatIds = showSeatIds.map(Number);

    if (
      seatIds.some(
        (id: number) => !Number.isInteger(id) || id <= 0
      ) ||
      new Set(seatIds).size !== seatIds.length
    ) {
      throw new BookingError(
        "Seat IDs must be valid and must not contain duplicates."
      );
    }

    const idempotencyKey = req.header("Idempotency-Key")?.trim();

    if (idempotencyKey && idempotencyKey.length > 200) {
      throw new BookingError("Invalid idempotency key.");
    }

    const booking = await createBookingService({
      showId: parsedShowId,
      customerName: customerName.trim(),
      phone: normalizedPhone,
      email: email.trim().toLowerCase(),
      showSeatIds: seatIds,
      idempotencyKey
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully.",
      data: booking
    });

  } catch (error) {
    const bookingError = error as BookingError;

    res.status(bookingError.statusCode || 500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Unable to create booking."
    });
  }
};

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
    res.status(500).json({
      success: false,
      message: "Unable to retrieve customer bookings."
    });
  }
};
