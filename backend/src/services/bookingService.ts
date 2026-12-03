
import pool from "../config/database";
import type { PoolClient } from "pg";
import type {
  CreateBookingInput,
  BookingResponse
} from "../types/booking";
import {
  BookingError,
  generateBookingNumber
} from "../utils/bookingUtils";

const getBookingQuery = `
  SELECT
    b.booking_number AS "bookingNumber",
    m.title AS "movieTitle",
    t.name AS "theatreName",
    TO_CHAR(sh.show_time, 'HH12:MI AM') AS "showTime",
    COALESCE(
      (
        SELECT ARRAY_AGG(bs.seat_number ORDER BY bs.seat_number)
        FROM booking_seats bs
        WHERE bs.booking_id = b.booking_id
          AND bs.seat_status = 'CONFIRMED'
      ),
      ARRAY[]::text[]
    ) AS "seatNumbers",
    c.full_name AS "customerName",
    c.phone AS "phone",
    c.email AS "email",
    b.total_amount AS "totalAmount",
    b.booking_date AS "bookingDate",
    b.booking_status AS "bookingStatus",
    sc.screen_name AS "screenName",
    TO_CHAR(sh.show_date, 'YYYY-MM-DD') AS "showDate"
  FROM bookings b
  INNER JOIN customers c ON c.customer_id = b.customer_id
  INNER JOIN shows sh ON sh.show_id = b.show_id
  INNER JOIN movies m ON m.movie_id = sh.movie_id
  INNER JOIN screens sc ON sc.screen_id = sh.screen_id
  INNER JOIN theatres t ON t.theatre_id = sc.theatre_id
`;

export const getBookingByNumber = async (
  bookingNumber: string
): Promise<BookingResponse | null> => {
  const result = await pool.query(
    `${getBookingQuery} WHERE b.booking_number = $1`,
    [bookingNumber]
  );

  return result.rows[0] ?? null;
};

export const getBookingsByPhone = async (
  phone: string
): Promise<BookingResponse[]> => {
  const result = await pool.query(
    `${getBookingQuery}
     WHERE c.phone = $1
     ORDER BY b.booking_date DESC`,
    [phone]
  );

  return result.rows;
};

export const createBooking = async (
  input: CreateBookingInput
): Promise<BookingResponse> => {
  const {
    showId,
    customerName,
    phone,
    email,
    showSeatIds,
    idempotencyKey
  } = input;

  // If the same request was already completed, return its booking.
  if (idempotencyKey) {
    const existing = await pool.query(
      `SELECT booking_number
       FROM bookings
       WHERE idempotency_key = $1`,
      [idempotencyKey]
    );

    if (existing.rows.length > 0) {
      const booking = await getBookingByNumber(
        existing.rows[0].booking_number
      );

      if (booking) return booking;
    }
  }

  const client: PoolClient = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    // Confirm that the show exists, is active and has not passed.
    const showResult = await client.query(
      `SELECT show_id
       FROM shows
       WHERE show_id = $1
         AND status = 'ACTIVE'
         AND show_date >= CURRENT_DATE
       FOR SHARE`,
      [showId]
    );

    if (showResult.rows.length === 0) {
      throw new BookingError(
        "This show is unavailable or has already passed.",
        404
      );
    }

    // Lock selected seats so simultaneous requests cannot book them.
    const seatResult = await client.query(
      `SELECT
         ss.show_seat_id,
         ss.status,
         ss.price,
         s.row_label,
         s.seat_number
       FROM show_seats ss
       INNER JOIN seats s ON s.seat_id = ss.seat_id
       WHERE ss.show_id = $1
         AND ss.show_seat_id = ANY($2::int[])
       ORDER BY ss.show_seat_id
       FOR UPDATE OF ss`,
      [showId, showSeatIds]
    );

    if (seatResult.rows.length !== showSeatIds.length) {
      throw new BookingError(
        "One or more selected seats do not belong to this show.",
        400
      );
    }

    const unavailableSeats = seatResult.rows.filter(
      (seat) => seat.status !== "AVAILABLE"
    );

    if (unavailableSeats.length > 0) {
      throw new BookingError(
        "One or more selected seats are already booked or unavailable.",
        409
      );
    }

    // Calculate the total using database prices, not frontend values.
    const totalAmount = seatResult.rows.reduce(
      (total, seat) => total + Number(seat.price),
      0
    );

    // Find the customer by phone or email.
    const customerResult = await client.query(
      `SELECT customer_id, phone, email
       FROM customers
       WHERE phone = $1 OR email = $2
       FOR UPDATE`,
      [phone, email]
    );

    let customerId: number;

    if (customerResult.rows.length > 0) {
      const customer = customerResult.rows[0];

      if (customer.phone !== phone || customer.email !== email) {
        throw new BookingError(
          "The phone number or email is already registered to another customer.",
          409
        );
      }

      customerId = customer.customer_id;

      await client.query(
        `UPDATE customers
         SET full_name = $1
         WHERE customer_id = $2`,
        [customerName, customerId]
      );
    } else {
      const newCustomer = await client.query(
        `INSERT INTO customers (full_name, phone, email)
         VALUES ($1, $2, $3)
         RETURNING customer_id`,
        [customerName, phone, email]
      );

      customerId = newCustomer.rows[0].customer_id;
    }

    const bookingNumber = generateBookingNumber();

    // Create the booking.
    const bookingResult = await client.query(
      `INSERT INTO bookings (
         booking_number,
         customer_id,
         show_id,
         total_amount,
         booking_status,
         booking_source,
         idempotency_key
       )
       VALUES ($1, $2, $3, $4, 'CONFIRMED', 'Website', $5)
       RETURNING booking_id`,
      [
        bookingNumber,
        customerId,
        showId,
        totalAmount,
        idempotencyKey ?? null
      ]
    );

    const bookingId = bookingResult.rows[0].booking_id;

    // Save each selected seat against this booking.
    for (const seat of seatResult.rows) {
      const seatNumber = `${seat.row_label}${seat.seat_number}`;

      await client.query(
        `INSERT INTO booking_seats (
           booking_id,
           show_seat_id,
           seat_number,
           price,
           seat_status
         )
         VALUES ($1, $2, $3, $4, 'CONFIRMED')`,
        [
          bookingId,
          seat.show_seat_id,
          seatNumber,
          seat.price
        ]
      );
    }

    // Mark the seats as booked.
    const updateResult = await client.query(
      `UPDATE show_seats
       SET status = 'BOOKED'
       WHERE show_id = $1
         AND show_seat_id = ANY($2::int[])
         AND status = 'AVAILABLE'`,
      [showId, showSeatIds]
    );

    if (updateResult.rowCount !== showSeatIds.length) {
      throw new BookingError(
        "Seat availability changed. Please try again.",
        409
      );
    }

    await client.query("COMMIT");
    transactionStarted = false;

    const booking = await getBookingByNumber(bookingNumber);

    if (!booking) {
      throw new Error("Booking was saved but confirmation could not be retrieved.");
    }

    return booking;

  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    // If another identical request completed concurrently,
    // return its booking instead of creating a duplicate.
    const databaseError = error as { code?: string };

    if (databaseError.code === "23505" && idempotencyKey) {
      const existing = await pool.query(
        `SELECT booking_number
         FROM bookings
         WHERE idempotency_key = $1`,
        [idempotencyKey]
      );

      if (existing.rows.length > 0) {
        const booking = await getBookingByNumber(
          existing.rows[0].booking_number
        );

        if (booking) return booking;
      }
    }

    if (databaseError.code === "23505") {
      throw new BookingError(
        "This customer or booking already exists. Please check the details.",
        409
      );
    }

    throw error;

  } finally {
    client.release();
  }
};
