
import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_DATABASE,
  ssl: {
    rejectUnauthorized: true,
  },
});

// Test PostgreSQL connection
pool.on("connect", () => {
  console.log("PostgreSQL client connected successfully!");
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL error:", error);
});

// Check database connection
export const connectDatabase = async (): Promise<void> => {
  try {
    const result = await pool.query("SELECT NOW() AS current_time");

    console.log("--------------------------------------");
    console.log("STAR CINEPLEX DATABASE");
    console.log("PostgreSQL Connected Successfully!");
    console.log("Database:", process.env.DB_DATABASE);
    console.log("Time:", result.rows[0].current_time);
    console.log("--------------------------------------");
  } catch (error) {
    console.error("PostgreSQL Connection Failed:", error);
    throw error;
  }
};

export default pool;
