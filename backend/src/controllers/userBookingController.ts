import type { Response } from "express";

import type {
  AuthenticatedRequest,
} from "../middleware/authMiddleware";

import {
  getBookingsByUserId,
} from "../services/userBookingService";

export async function getMyBookings(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  try {
    const bookings = await getBookingsByUserId(
      req.user!.userId
    );

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error("Get my bookings error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve your tickets.",
    });
  }
}
