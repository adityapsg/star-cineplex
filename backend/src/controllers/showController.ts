
import type { Request, Response } from "express";
import pool from "../config/database";

export const getShowsByMovie = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const movieId = Number(req.params.movieId);

    if (!Number.isInteger(movieId) || movieId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid movie ID."
      });
      return;
    }

    const result = await pool.query(
      `SELECT
         sh.show_id AS id,
         sh.movie_id AS "movieId",
         m.title AS "movieTitle",
         sc.theatre_id AS "theatreId",
         t.name AS "theatreName",
         t.location,
         sc.screen_id AS "screenId",
         sc.screen_name AS "screenName",
         TO_CHAR(sh.show_date, 'YYYY-MM-DD') AS "showDate",
         TO_CHAR(sh.show_time, 'HH12:MI AM') AS "showTime",
         sh.ticket_price AS "ticketPrice"
       FROM shows sh
       INNER JOIN movies m ON m.movie_id = sh.movie_id
       INNER JOIN screens sc ON sc.screen_id = sh.screen_id
       INNER JOIN theatres t ON t.theatre_id = sc.theatre_id
       WHERE sh.movie_id = $1
         AND sh.status = 'ACTIVE'
         AND sh.show_date >= CURRENT_DATE
       ORDER BY sh.show_date, t.theatre_id, sh.show_time`,
      [movieId]
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    console.error("Get shows error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to retrieve shows."
    });
  }
};
