
import type { Request, Response } from "express";
import pool from "../config/database";

export const getTheatres = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT
        theatre_id AS id,
        name,
        location,
        total_screens AS screens
      FROM theatres
      ORDER BY theatre_id
    `);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    console.error("Get theatres error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to retrieve theatres."
    });
  }
};
