import type { Request, Response } from "express";
import pool from "../config/database";
import { cleanupExpiredReservations } from "../services/paymentService";

export const getSeatsByShow = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const showId = Number(req.params.showId);

    if (!Number.isInteger(showId) || showId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid show ID.",
      });
      return;
    }

    await cleanupExpiredReservations();

    const showResult = await pool.query(
      `SELECT show_id
       FROM shows
       WHERE show_id = $1`,
      [showId]
    );

    if (!showResult.rows.length) {
      res.status(404).json({
        success: false,
        message: "Show not found.",
      });
      return;
    }

    const result = await pool.query(
      `SELECT
         s.seat_id AS id,
         ss.show_seat_id AS "showSeatId",
         s.screen_id AS "screenId",
         CONCAT(s.row_label, s.seat_number) AS "seatNumber",
         s.row_label AS row,
         s.seat_number AS number,
         s.seat_type AS "seatType",
         ss.status,
         ss.price
       FROM show_seats ss
       INNER JOIN seats s ON s.seat_id = ss.seat_id
       WHERE ss.show_id = $1
       ORDER BY s.row_label, s.seat_number`,
      [showId]
    );

    const seats = result.rows.map((seat) => ({
      ...seat,
      number: Number(seat.number),
      price: Number(seat.price),
    }));

    res.status(200).json({
      success: true,
      showId,
      count: seats.length,
      data: seats,
    });

  } catch (error) {
    console.error("Get seats error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve seats.",
    });
  }
};