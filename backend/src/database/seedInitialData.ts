
import pool from "../config/database";
import { movies } from "./movies.data";

const theatres = [
    {
        id: 1,
        name: "PVR Luxe",
        location: "Phoenix Marketcity, Velachery",
        screens: 8
    },
    {
        id: 2,
        name: "INOX",
        location: "The Marina Mall, OMR",
        screens: 6
    },
    {
        id: 3,
        name: "AGS Cinemas",
        location: "Navalur, Chennai",
        screens: 5
    },
    {
        id: 4,
        name: "SPI Palazzo",
        location: "Forum Vijaya Mall, Vadapalani",
        screens: 7
    }
];

async function seedDatabase() {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Insert or update movies
        for (const movie of movies) {
            await client.query(
                `INSERT INTO movies
                (movie_id, title, poster, banner, genre, duration,
                 rating, description, release_year, status)
                VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
                ON CONFLICT (movie_id)
                DO UPDATE SET
                    title = EXCLUDED.title,
                    poster = EXCLUDED.poster,
                    banner = EXCLUDED.banner,
                    genre = EXCLUDED.genre,
                    duration = EXCLUDED.duration,
                    rating = EXCLUDED.rating,
                    description = EXCLUDED.description,
                    release_year = EXCLUDED.release_year,
                    status = EXCLUDED.status`,
                [
                    movie.id,
                    movie.title,
                    movie.poster,
                    movie.banner,
                    movie.genre,
                    movie.duration,
                    movie.rating,
                    movie.description,
                    movie.releaseYear,
                    movie.status
                ]
            );
        }

        // Insert or update theatres
        for (const theatre of theatres) {
            const result = await client.query(
                `INSERT INTO theatres
                (theatre_id, name, location, total_screens)
                VALUES ($1,$2,$3,$4)
                ON CONFLICT (theatre_id)
                DO UPDATE SET
                    name = EXCLUDED.name,
                    location = EXCLUDED.location,
                    total_screens = EXCLUDED.total_screens
                RETURNING theatre_id`,
                [
                    theatre.id,
                    theatre.name,
                    theatre.location,
                    theatre.screens
                ]
            );

            const theatreId = result.rows[0].theatre_id;

            // Create screens for each theatre
            for (let i = 1; i <= theatre.screens; i++) {
                await client.query(
                    `INSERT INTO screens (theatre_id, screen_name)
                     VALUES ($1, $2)
                     ON CONFLICT (theatre_id, screen_name)
                     DO NOTHING`,
                    [theatreId, `Screen ${i}`]
                );
            }
        }

        // Synchronize identity sequences after explicit IDs
        await client.query(`
            SELECT setval(
                pg_get_serial_sequence('movies', 'movie_id'),
                COALESCE((SELECT MAX(movie_id) FROM movies), 1),
                EXISTS (SELECT 1 FROM movies)
            )
        `);

        await client.query(`
            SELECT setval(
                pg_get_serial_sequence('theatres', 'theatre_id'),
                COALESCE((SELECT MAX(theatre_id) FROM theatres), 1),
                EXISTS (SELECT 1 FROM theatres)
            )
        `);

        await client.query("COMMIT");

        console.log("--------------------------------------");
        console.log("STAR CINEPLEX DATA SEEDING");
        console.log("--------------------------------------");
        console.log(`Movies inserted/updated: ${movies.length}`);
        console.log(`Theatres inserted/updated: ${theatres.length}`);
        console.log("Screens created: 26");
        console.log("Database seeding completed!");
        console.log("--------------------------------------");

    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Database seeding failed:", error);
        process.exitCode = 1;

    } finally {
        client.release();
        await pool.end();
    }
}

seedDatabase();
