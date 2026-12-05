
import { createHmac, timingSafeEqual } from "crypto";
import pool from "../config/database";
import { getRazorpay } from "../config/razorpay";
import {
  BookingError,
  generateBookingNumber,
} from "../utils/bookingUtils";
import { getBookingByNumber } from "./bookingService";

interface CreatePaymentOrderInput {
  showId: number;
  customerName: string;
  phone: string;
  email: string;
  showSeatIds: number[];
  idempotencyKey?: string;
  userId?: number;
}

interface VerifyPaymentInput {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

const RESERVATION_MINUTES = 10;

// --------------------------------------------------
// CLEANUP EXPIRED RESERVATIONS
// --------------------------------------------------

export async function cleanupExpiredReservations(): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const expiredResult = await client.query(
      `SELECT booking_id
       FROM bookings
       WHERE booking_status = 'PENDING'
         AND payment_status = 'PENDING'
         AND payment_expires_at <= NOW()
       FOR UPDATE SKIP LOCKED`
    );

    const bookingIds = expiredResult.rows.map(
      (row) => Number(row.booking_id)
    );

    if (bookingIds.length === 0) {
      await client.query("COMMIT");
      return;
    }

    await client.query(
      `UPDATE show_seats ss
       SET status = 'AVAILABLE'
       FROM booking_seats bs
       WHERE bs.booking_id = ANY($1::int[])
         AND bs.show_seat_id = ss.show_seat_id
         AND ss.status = 'RESERVED'`,
      [bookingIds]
    );

    await client.query(
      `UPDATE booking_seats
       SET seat_status = 'CANCELLED'
       WHERE booking_id = ANY($1::int[])
         AND seat_status = 'PENDING'`,
      [bookingIds]
    );

    await client.query(
      `UPDATE bookings
       SET booking_status = 'CANCELLED',
           payment_status = 'FAILED'
       WHERE booking_id = ANY($1::int[])`,
      [bookingIds]
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Expired reservation cleanup failed:", error);
    throw error;
  } finally {
    client.release();
  }
}

// --------------------------------------------------
// RELEASE A BOOKING IF RAZORPAY ORDER CREATION FAILS
// --------------------------------------------------

async function releaseFailedOrder(
  bookingId: number
): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      `UPDATE show_seats ss
       SET status = 'AVAILABLE'
       FROM booking_seats bs
       WHERE bs.booking_id = $1
         AND bs.show_seat_id = ss.show_seat_id
         AND ss.status = 'RESERVED'`,
      [bookingId]
    );

    await client.query(
      `UPDATE booking_seats
       SET seat_status = 'CANCELLED'
       WHERE booking_id = $1
         AND seat_status = 'PENDING'`,
      [bookingId]
    );

    await client.query(
      `UPDATE bookings
       SET booking_status = 'CANCELLED',
           payment_status = 'FAILED'
       WHERE booking_id = $1
         AND booking_status = 'PENDING'`,
      [bookingId]
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Failed to release booking:", error);
    throw error;
  } finally {
    client.release();
  }
}

// --------------------------------------------------
// CREATE RAZORPAY ORDER AND RESERVE SEATS
// --------------------------------------------------

export async function createPaymentOrder(
  input: CreatePaymentOrderInput
) {
  await cleanupExpiredReservations();

  // Handle an existing idempotency key.
  if (input.idempotencyKey) {
    const existing = await pool.query(
      `SELECT
         booking_number,
         razorpay_order_id,
         booking_status,
         payment_expires_at
       FROM bookings
       WHERE idempotency_key = $1`,
      [input.idempotencyKey]
    );

    if (existing.rows.length > 0) {
      const booking = existing.rows[0];

      if (
        booking.booking_status === "PENDING" &&
        booking.razorpay_order_id &&
        new Date(booking.payment_expires_at).getTime() > Date.now()
      ) {
        const existingOrder = await getRazorpay().orders.fetch(
          booking.razorpay_order_id
        );

        return {
          keyId: process.env.RAZORPAY_KEY_ID,
          orderId: existingOrder.id,
          razorpayOrderId: existingOrder.id,
          amount: existingOrder.amount,
          currency: existingOrder.currency,
          bookingNumber: booking.booking_number,
        };
      }

      throw new BookingError(
        "This booking request has already been used. Please start again.",
        409
      );
    }
  }

  const client = await pool.connect();

  let bookingId: number | null = null;
  let bookingNumber = "";
  let totalAmount = 0;
  let seatNumbers: string[] = [];

  try {
    await client.query("BEGIN");

    // Lock the selected seats to prevent simultaneous reservations.
    const seatResult = await client.query(
      `SELECT
         ss.show_seat_id,
         ss.status,
         ss.price,
         CONCAT(s.row_label, s.seat_number) AS seat_number
       FROM show_seats ss
       INNER JOIN seats s ON s.seat_id = ss.seat_id
       WHERE ss.show_id = $1
         AND ss.show_seat_id = ANY($2::int[])
       ORDER BY ss.show_seat_id
       FOR UPDATE OF ss`,
      [input.showId, input.showSeatIds]
    );

    if (seatResult.rows.length !== input.showSeatIds.length) {
      throw new BookingError(
        "Some selected seats do not belong to this show."
      );
    }

    const unavailable = seatResult.rows.some(
      (seat) => seat.status !== "AVAILABLE"
    );

    if (unavailable) {
      throw new BookingError(
        "One or more selected seats are no longer available. Please select again.",
        409
      );
    }

    seatNumbers = seatResult.rows.map(
      (seat) => seat.seat_number
    );

    totalAmount = seatResult.rows.reduce(
      (sum, seat) => sum + Number(seat.price),
      0
    );

    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      throw new BookingError("Invalid booking amount.");
    }

    // Find or create the customer.
    const customerResult = await client.query(
      `SELECT customer_id
       FROM customers
       WHERE phone = $1
       LIMIT 1
       FOR UPDATE`,
      [input.phone]
    );

    let customerId: number;

    if (customerResult.rows.length > 0) {
      customerId = Number(customerResult.rows[0].customer_id);

      await client.query(
        `UPDATE customers
         SET full_name = $1,
             email = $2
         WHERE customer_id = $3`,
        [input.customerName, input.email, customerId]
      );
    } else {
      const newCustomer = await client.query(
        `INSERT INTO customers (full_name, phone, email)
         VALUES ($1, $2, $3)
         RETURNING customer_id`,
        [input.customerName, input.phone, input.email]
      );

      customerId = Number(newCustomer.rows[0].customer_id);
    }

    bookingNumber = generateBookingNumber();

    // Create a pending booking.

    // Create a pending booking.
    const bookingResult = await client.query(
      `INSERT INTO bookings (
         booking_number,
         customer_id,
         user_id,
         show_id,
         total_amount,
         booking_status,
         booking_source,
         idempotency_key,
         payment_status,
         payment_expires_at
       )
       VALUES (
         $1, $2, $3, $4, $5,
         'PENDING',
         'Website',
         $6,
         'PENDING',
         NOW() + ($7 * INTERVAL '1 minute')
       )
       RETURNING booking_id, user_id`,
      [
        bookingNumber,
        customerId,
        input.userId ?? null,
        input.showId,
        totalAmount,
        input.idempotencyKey || null,
        RESERVATION_MINUTES,
      ]
    );

    bookingId = Number(bookingResult.rows[0].booking_id);

    console.log("[BOOKING INSERT RESULT]", {
      bookingId,
      insertedUserId: bookingResult.rows[0].user_id,
      inputUserId: input.userId ?? null,
    });


    // Insert the selected seats into the booking.
    for (const seat of seatResult.rows) {
      await client.query(
        `INSERT INTO booking_seats (
           booking_id,
           show_seat_id,
           seat_number,
           price,
           seat_status
         )
         VALUES ($1, $2, $3, $4, 'PENDING')`,
        [
          bookingId,
          seat.show_seat_id,
          seat.seat_number,
          seat.price,
        ]
      );
    }

    // Reserve the seats.
    const reservationResult = await client.query(
      `UPDATE show_seats
       SET status = 'RESERVED'
       WHERE show_id = $1
         AND show_seat_id = ANY($2::int[])
         AND status = 'AVAILABLE'
       RETURNING show_seat_id`,
      [input.showId, input.showSeatIds]
    );

    if (reservationResult.rows.length !== input.showSeatIds.length) {
      throw new BookingError(
        "Unable to reserve all selected seats. Please try again.",
        409
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");

    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new BookingError(
        "This booking request already exists. Please try again.",
        409
      );
    }

    throw error;
  } finally {
    client.release();
  }

  // Create the Razorpay order after the database transaction.
  try {
    const amountInPaise = Math.round(totalAmount * 100);

    const order = await getRazorpay().orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: bookingNumber,
      notes: {
        bookingNumber,
        showId: String(input.showId),
      },
    });

    await pool.query(
      `UPDATE bookings
       SET razorpay_order_id = $1
       WHERE booking_id = $2`,
      [order.id, bookingId]
    );

    return {
      keyId: process.env.RAZORPAY_KEY_ID,
      orderId: order.id,
      razorpayOrderId: order.id,
      amount: order.amount,
      currency: order.currency,
      bookingNumber,
      customerName: input.customerName,
      phone: input.phone,
      email: input.email,
      seatNumbers,
      totalAmount,
      expiresInMinutes: RESERVATION_MINUTES,
    };
  } catch (error) {
    if (bookingId !== null) {
      try {
        await releaseFailedOrder(bookingId);
      } catch (releaseError) {
        console.error(
          "Could not release seats after order failure:",
          releaseError
        );
      }
    }

    throw error;
  }
}

// --------------------------------------------------
// VERIFY RAZORPAY PAYMENT AND CONFIRM BOOKING
// --------------------------------------------------


export async function verifyPayment(
  input: VerifyPaymentInput
) {
  const secret = process.env.RAZORPAY_KEY_SECRET;

  if (!secret) {
    throw new Error("Razorpay secret is missing.");
  }

  // Verify Razorpay's HMAC SHA256 signature.
  const expectedSignature = createHmac("sha256", secret)
    .update(
      `${input.razorpayOrderId}|${input.razorpayPaymentId}`
    )
    .digest("hex");

  const received = Buffer.from(input.razorpaySignature, "hex");
  const expected = Buffer.from(expectedSignature, "hex");

  if (
    received.length !== expected.length ||
    !timingSafeEqual(received, expected)
  ) {
    throw new BookingError(
      "Payment signature verification failed.",
      400
    );
  }

  const client = await pool.connect();

  let bookingNumber = "";

  try {
    await client.query("BEGIN");

    // Lock the booking associated with this Razorpay order.
    const bookingResult = await client.query(
      `SELECT
         booking_id,
         booking_number,
         total_amount,
         booking_status,
         payment_status,
         payment_expires_at,
         razorpay_payment_id
       FROM bookings
       WHERE razorpay_order_id = $1
       FOR UPDATE`,
      [input.razorpayOrderId]
    );

    if (bookingResult.rows.length === 0) {
      throw new BookingError("Booking not found.", 404);
    }

    const booking = bookingResult.rows[0];

    bookingNumber = booking.booking_number;

    // Allow safe repeat verification of the same successful payment.
    if (
      booking.booking_status === "CONFIRMED" &&
      booking.payment_status === "PAID" &&
      booking.razorpay_payment_id === input.razorpayPaymentId
    ) {
      await client.query("COMMIT");

      const confirmedBooking = await getBookingByNumber(
        bookingNumber
      );

      return {
        bookingNumber,
        bookingStatus: "CONFIRMED",
        paymentStatus: "PAID",
        message: "Payment was already verified.",
        booking: confirmedBooking,
      };
    }

    if (
      booking.booking_status !== "PENDING" ||
      booking.payment_status !== "PENDING"
    ) {
      throw new BookingError(
        "This booking is no longer pending.",
        409
      );
    }

    if (
      !booking.payment_expires_at ||
      new Date(booking.payment_expires_at).getTime() <= Date.now()
    ) {
      throw new BookingError(
        "The payment reservation has expired. Please book again.",
        409
      );
    }

    // Fetch payment details directly from Razorpay.
    const razorpay = getRazorpay();

    let payment = await razorpay.payments.fetch(
      input.razorpayPaymentId
    );

    if (payment.order_id !== input.razorpayOrderId) {
      throw new BookingError(
        "Payment does not belong to this order.",
        400
      );
    }

    const expectedAmount = Math.round(
      Number(booking.total_amount) * 100
    );

    if (
      Number(payment.amount) !== expectedAmount ||
      payment.currency !== "INR"
    ) {
      throw new BookingError(
        "Payment amount does not match the booking.",
        400
      );
    }

    // Capture authorized payments if automatic capture is disabled.
    if (payment.status === "authorized") {
      await razorpay.payments.capture(
        input.razorpayPaymentId,
        expectedAmount,
        "INR"
      );

      // Fetch again to confirm that payment was captured.
      payment = await razorpay.payments.fetch(
        input.razorpayPaymentId
      );
    }

    if (payment.status !== "captured") {
      throw new BookingError(
        `Payment is not captured. Current status: ${payment.status}`,
        400
      );
    }

    // Confirm only seats belonging to this pending booking.
    const seatUpdate = await client.query(
      `UPDATE show_seats ss
       SET status = 'BOOKED'
       FROM booking_seats bs
       WHERE bs.booking_id = $1
         AND bs.show_seat_id = ss.show_seat_id
         AND bs.seat_status = 'PENDING'
         AND ss.status = 'RESERVED'
       RETURNING ss.show_seat_id`,
      [booking.booking_id]
    );

    const pendingSeatCount = await client.query(
      `SELECT COUNT(*)::int AS count
       FROM booking_seats
       WHERE booking_id = $1
         AND seat_status = 'PENDING'`,
      [booking.booking_id]
    );

    if (
      seatUpdate.rows.length !==
      Number(pendingSeatCount.rows[0].count)
    ) {
      throw new BookingError(
        "Some reserved seats are no longer available.",
        409
      );
    }

    await client.query(
      `UPDATE booking_seats
       SET seat_status = 'CONFIRMED'
       WHERE booking_id = $1
         AND seat_status = 'PENDING'`,
      [booking.booking_id]
    );

    await client.query(
      `UPDATE bookings
       SET booking_status = 'CONFIRMED',
           payment_status = 'PAID',
           razorpay_payment_id = $1,
           razorpay_signature = $2
       WHERE booking_id = $3`,
      [
        input.razorpayPaymentId,
        input.razorpaySignature,
        booking.booking_id,
      ]
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  const confirmedBooking = await getBookingByNumber(
    bookingNumber
  );

  return {
    bookingNumber,
    paymentId: input.razorpayPaymentId,
    bookingStatus: "CONFIRMED",
    paymentStatus: "PAID",
    booking: confirmedBooking,
  };
}
