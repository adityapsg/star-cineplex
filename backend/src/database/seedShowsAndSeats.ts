
import pool from "../config/database";

const showTimes = [
    { time: "10:30", price: 180 },
    { time: "13:45", price: 220 },
    { time: "16:30", price: 250 },
    { time: "19:30", price: 280 },
    { time: "22:15", price: 220 }
];

const DAYS_TO_GENERATE = 7;
const PREMIUM_EXTRA = 80;

function getDate(offset: number): string {
    const date = new Date();
    date.setDate(date.getDate() + offset);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

async function seedShowsAndSeats() {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Get all currently showing movies
        const movieResult = await client.query(`
            SELECT movie_id, title
            FROM movies
            WHERE status = 'now-showing'
            ORDER BY movie_id
        `);

        const availableMovies = movieResult.rows;

        if (availableMovies.length === 0) {
            throw new Error("No now-showing movies found. Seed movies first.");
        }

        // Get all physical screens
        const screenResult = await client.query(`
            SELECT
                screen_id,
                theatre_id,
                ROW_NUMBER() OVER (
                    PARTITION BY theatre_id
                    ORDER BY screen_id
                ) - 1 AS screen_index
            FROM screens
            ORDER BY theatre_id, screen_id
        `);

        const screens = screenResult.rows;

        if (screens.length === 0) {
            throw new Error("No screens found. Seed theatres first.");
        }

        // Create 80 physical seats for each screen
        for (const screen of screens) {
            await client.query(`
                INSERT INTO seats
                    (screen_id, row_label, seat_number, seat_type)
                SELECT
                    $1,
                    CHR(65 + row_num),
                    seat_num,
                    CASE
                        WHEN row_num >= 5 THEN 'Premium'
                        ELSE 'Standard'
                    END
                FROM generate_series(0, 7) AS row_num
                CROSS JOIN generate_series(1, 10) AS seat_num
                ON CONFLICT (screen_id, row_label, seat_number)
                DO NOTHING
            `, [screen.screen_id]);
        }

        let totalShows = 0;
        let totalShowSeats = 0;

        // Generate seven days of show schedules
        for (let day = 0; day < DAYS_TO_GENERATE; day++) {
            const showDate = getDate(day);

            for (const screen of screens) {
                for (let slot = 0; slot < showTimes.length; slot++) {

                    // Distribute movies across physical screens
                    const movieIndex =
                        (
                            Number(screen.screen_index) * 5 +
                            slot +
                            day * 3 +
                            (Number(screen.theatre_id) - 1) * 2
                        ) % availableMovies.length;

                    const movie = availableMovies[movieIndex];
                    const timeSlot = showTimes[slot];

                    // PVR Luxe has an additional ₹40
                    const ticketPrice =
                        timeSlot.price +
                        (Number(screen.theatre_id) === 1 ? 40 : 0);

                    // Create or update show
                    const showResult = await client.query(`
                        INSERT INTO shows (
                            movie_id,
                            screen_id,
                            show_date,
                            show_time,
                            ticket_price,
                            status
                        )
                        VALUES ($1, $2, $3, $4, $5, 'ACTIVE')
                        ON CONFLICT (screen_id, show_date, show_time)
                        DO UPDATE SET
                            movie_id = EXCLUDED.movie_id,
                            ticket_price = EXCLUDED.ticket_price,
                            status = 'ACTIVE'
                        RETURNING show_id
                    `, [
                        movie.movie_id,
                        screen.screen_id,
                        showDate,
                        timeSlot.time,
                        ticketPrice
                    ]);

                    const showId = showResult.rows[0].show_id;

                    // Generate show-specific seat availability
                    const seatResult = await client.query(`
                        INSERT INTO show_seats (
                            show_id,
                            seat_id,
                            status,
                            price
                        )
                        SELECT
                            $1,
                            seat_id,
                            'AVAILABLE',
                            $2 + CASE
                                WHEN seat_type = 'Premium'
                                THEN $3
                                ELSE 0
                            END
                        FROM seats
                        WHERE screen_id = $4
                        ON CONFLICT (show_id, seat_id)
                        DO UPDATE SET
                            price = EXCLUDED.price
                        WHERE show_seats.status = 'AVAILABLE'
                    `, [
                        showId,
                        ticketPrice,
                        PREMIUM_EXTRA,
                        screen.screen_id
                    ]);

                    totalShows++;
                    totalShowSeats += seatResult.rowCount ?? 0;
                }
            }
        }

        await client.query("COMMIT");

        const showCount = await client.query(
            "SELECT COUNT(*)::int AS total FROM shows WHERE show_date >= CURRENT_DATE"
        );

        const seatCount = await client.query(
            "SELECT COUNT(*)::int AS total FROM show_seats"
        );

        console.log("--------------------------------------");
        console.log("STAR CINEPLEX SHOWTIME SEEDING");
        console.log("--------------------------------------");
        console.log("Movies:", availableMovies.length);
        console.log("Physical screens:", screens.length);
        console.log("Days generated:", DAYS_TO_GENERATE);
        console.log("Showtime slots per screen/day:", showTimes.length);
        console.log("New show entries processed:", totalShows);
        console.log("New seat entries processed:", totalShowSeats);
        console.log("Total upcoming shows in database:", showCount.rows[0].total);
        console.log("Total show seats in database:", seatCount.rows[0].total);
        console.log("Showtime and seat seeding completed!");
        console.log("--------------------------------------");

    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Showtime seeding failed:", error);
        process.exitCode = 1;

    } finally {
        client.release();
        await pool.end();
    }
}

seedShowsAndSeats();
