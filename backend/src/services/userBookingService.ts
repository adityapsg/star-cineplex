
import pool from "../config/database";

export async function getBookingsByUserId(userId: number) {
  const result = await pool.query(
    `SELECT
       b.booking_id AS "bookingId",
       b.booking_number AS "bookingNumber",
       c.full_name AS "customerName",
       m.title AS "movieTitle",
       t.name AS "theatreName",
       sc.screen_name AS "screenName",
       TO_CHAR(sh.show_date, 'YYYY-MM-DD') AS "showDate",
       TO_CHAR(sh.show_time, 'HH12:MI AM') AS "showTime",
       COALESCE(
         ARRAY_AGG(bs.seat_number ORDER BY bs.seat_number)
         FILTER (WHERE bs.seat_status = 'CONFIRMED'),
         ARRAY[]::text[]
       ) AS "seatNumbers",
       b.total_amount AS "totalAmount",
       b.booking_status AS "bookingStatus",
       b.booking_source AS "bookingSource",
       b.booking_date AS "bookingDate"
     FROM bookings b
     INNER JOIN customers c
       ON c.customer_id = b.customer_id
     INNER JOIN shows sh
       ON sh.show_id = b.show_id
     INNER JOIN movies m
       ON m.movie_id = sh.movie_id
     INNER JOIN screens sc
       ON sc.screen_id = sh.screen_id
     INNER JOIN theatres t
       ON t.theatre_id = sc.theatre_id
     LEFT JOIN booking_seats bs
       ON bs.booking_id = b.booking_id
     WHERE b.user_id = $1
       AND b.booking_status = 'CONFIRMED'
     GROUP BY
       b.booking_id,
       c.customer_id,
       m.movie_id,
       t.theatre_id,
       sc.screen_id,
       sh.show_id
     ORDER BY b.booking_date DESC`,
    [userId]
  );

  return result.rows;
}
