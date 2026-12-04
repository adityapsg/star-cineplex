import pool from "../config/database";
import type { BookingResponse } from "../types/booking";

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
  WHERE b.booking_status = 'CONFIRMED'
`;

export const getBookingByNumber = async (
  bookingNumber: string
): Promise<BookingResponse | null> => {
  const result = await pool.query(
    `${getBookingQuery} AND b.booking_number = $1`,
    [bookingNumber]
  );

  return result.rows[0] ?? null;
};

export const getBookingsByPhone = async (
  phone: string
): Promise<BookingResponse[]> => {
  const result = await pool.query(
    `${getBookingQuery}
     AND c.phone = $1
     ORDER BY b.booking_date DESC`,
    [phone]
  );

  return result.rows;
};