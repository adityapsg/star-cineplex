
import type { Request, Response } from "express";
import pool from "../config/database";

export const getMovies = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT
        movie_id AS id,
        title,
        poster,
        banner,
        genre,
        duration,
        rating,
        description,
        release_year AS "releaseYear",
        status
      FROM movies
      ORDER BY movie_id
    `);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    console.error("Get movies error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to retrieve movies."
    });
  }
};

export const getMovieById = async (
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
         movie_id AS id,
         title,
         poster,
         banner,
         genre,
         duration,
         rating,
         description,
         release_year AS "releaseYear",
         status
       FROM movies
       WHERE movie_id = $1`,
      [movieId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: "Movie not found."
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Get movie error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to retrieve movie."
    });
  }
};
