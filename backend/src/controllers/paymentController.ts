import type {
  AuthenticatedRequest,
} from "../middleware/authMiddleware";
import type { Response } from "express";
import {
  createPaymentOrder,
  verifyPayment,
} from "../services/paymentService";
import {
  BookingError,
  normalizePhone,
} from "../utils/bookingUtils";

export async function createOrder(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  try {
    const {
      showId,
      customerName,
      phone,
      email,
      showSeatIds,
    } = req.body;

    const parsedShowId = Number(showId);

    if (!Number.isInteger(parsedShowId) || parsedShowId <= 0) {
      throw new BookingError("Invalid show ID.");
    }

    if (
      typeof customerName !== "string" ||
      customerName.trim().length < 2 ||
      customerName.trim().length > 100
    ) {
      throw new BookingError("Enter a valid customer name.");
    }

    if (typeof phone !== "string") {
      throw new BookingError("Enter a valid phone number.");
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
      throw new BookingError("Select between 1 and 8 seats.");
    }

    const seatIds = showSeatIds.map(Number);

    if (
      seatIds.some((id: number) => !Number.isInteger(id) || id <= 0) ||
      new Set(seatIds).size !== seatIds.length
    ) {
      throw new BookingError("Invalid or duplicate seat IDs.");
    }

  const idempotencyKey = req.header("Idempotency-Key")?.trim();

console.log("[PAYMENT ORDER AUTH CHECK]", {
  userId: req.user?.userId ?? null,
  authenticated: Boolean(req.user),
});

const order = await createPaymentOrder({
      showId: parsedShowId,
      customerName: customerName.trim(),
      phone: normalizedPhone,
      email: email.trim().toLowerCase(),
      showSeatIds: seatIds,
      idempotencyKey,
      userId: req.user?.userId,
    });

    res.status(201).json({
      success: true,
      message: "Payment order created.",
      data: order,
    });

  } catch (error) {
    const bookingError = error as BookingError;

    res.status(bookingError.statusCode || 500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Unable to create payment order.",
    });
  }
}

export async function verifyOrderPayment(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string"
    ) {
      throw new BookingError("Invalid payment verification details.");
    }

    const result = await verifyPayment({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    res.status(200).json({
      success: true,
      message: "Payment verified and booking confirmed.",
      data: result,
    });

  } catch (error) {
    const bookingError = error as BookingError;

    res.status(bookingError.statusCode || 500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Payment verification failed.",
    });
  }
}