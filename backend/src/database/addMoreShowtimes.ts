
import pool from "../config/database";

const DAYS_TO_GENERATE = 7;
const TARGET_SHOWS_PER_MOVIE = 8;
const PREMIUM_EXTRA = 80;

// 16 unique start times per screen, leaving enough slots
// to generate 80 shows even in a theatre with 5 screens.
const showTimes = [
    { time: "09:00", price: 180 },
    { time: "10:00", price: 220 },
    { time: "11:00", price: 220 },
    { time: "12:00", price: 250 },
    { time: "13:00", price: 220 },
    { time: "14:00", price: 250 },
    { time: "15:00", price: 250 },
    { time: "16:00", price: 250 },
    { time: "17:00", price: 280 },
    { time: "18:00", price: 280 },
    { time: "19:00", price: 280 },
    { time: "20:00", price: 280 },
    { time: "21:00", price: 220 },
    { time: "22:00", price: 220 },
    { time: "23:00", price: 220 },
    { time: "23:30", price: 220 }
];

async function addMoreShowtimes() {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const moviesResult = await client.query(`
            SELECT movie_id, title
            FROM movies
            WHERE status = 'now-showing'
            ORDER BY movie_id
        `);

        const screensResult = await client.query(`
            SELECT screen_id, theatre_id
            FROM screens
            ORDER BY theatre_id, screen_id
        `);

        const movies = moviesResult.rows;
        const screens = screensResult.rows;

        if (movies.length === 0 || screens.length === 0) {
            throw new Error("Movies or screens were not found.");
        }

        const theatreMap = new Map<number, typeof screens>();

        for (const screen of screens) {
            const theatreId = Number(screen.theatre_id);

            if (!theatreMap.has(theatreId)) {
                theatreMap.set(theatreId, []);
            }

            theatreMap.get(theatreId)!.push(screen);
        }

        let insertedShows = 0;
        let insertedSeats = 0;

        for (let day = 0; day < DAYS_TO_GENERATE; day++) {
            // Use the database date so dates match Neon CURRENT_DATE.
            const dateResult = await client.query(
                `SELECT TO_CHAR(CURRENT_DATE + $1::int, 'YYYY-MM-DD') AS show_date`,
                [day]
            );

            const showDate = dateResult.rows[0].show_date;

            for (const [theatreId, theatreScreens] of theatreMap) {
                // Build all available screen/time combinations.
                const candidates = theatreScreens.flatMap((screen) =>
                    showTimes.map((slot, slotIndex) => ({
                        screen,
                        slot,
                        slotIndex
                    }))
                );

                for (let movieIndex = 0; movieIndex < movies.length; movieIndex++) {
                    const movie = movies[movieIndex];

                    const existingResult = await client.query(
                        `
                        SELECT COUNT(*) AS total
                        FROM shows sh
                        INNER JOIN screens sc
                            ON sc.screen_id = sh.screen_id
                        WHERE sh.movie_id = $1
                          AND sc.theatre_id = $2
                          AND sh.show_date = $3
                          AND sh.status = 'ACTIVE'
                        `,
                        [movie.movie_id, theatreId, showDate]
                    );

                    const existingCount = Number(existingResult.rows[0].total);

                    let missingShows = Math.max(
                        0,
                        TARGET_SHOWS_PER_MOVIE - existingCount
                    );

                    if (missingShows === 0) {
                        continue;
                    }

                    // Rotate candidate order to distribute movies
                    // across screens and times.
                    const startIndex =
                        (movieIndex * 7 + day * 3) % candidates.length;

                    const orderedCandidates = [
                        ...candidates.slice(startIndex),
                        ...candidates.slice(0, startIndex)
                    ];

                    for (const candidate of orderedCandidates) {
                        if (missingShows === 0) {
                            break;
                        }

                        const ticketPrice =
                            candidate.slot.price +
                            (theatreId === 1 ? 40 : 0);

                        const showResult = await client.query(
                            `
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
                            DO NOTHING
                            RETURNING show_id
                            `,
                            [
                                movie.movie_id,
                                candidate.screen.screen_id,
                                showDate,
                                candidate.slot.time,
                                ticketPrice
                            ]
                        );

                        // This screen/time combination already exists.
                        if (showResult.rows.length === 0) {
                            continue;
                        }

                        const showId = showResult.rows[0].show_id;

                        const seatResult = await client.query(
                            `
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
                            DO NOTHING
                            `,
                            [
                                showId,
                                ticketPrice,
                                PREMIUM_EXTRA,
                                candidate.screen.screen_id
                            ]
                        );

                        const seatsCreated = seatResult.rowCount ?? 0;

                        if (seatsCreated === 0) {
                            throw new Error(
                                `No seats found for screen ${candidate.screen.screen_id}.`
                            );
                        }

                        insertedShows++;
                        insertedSeats += seatsCreated;
                        missingShows--;
                    }

                    if (missingShows > 0) {
                        throw new Error(
                            `Could not create 8 shows for "${movie.title}" ` +
                            `in theatre ${theatreId} on ${showDate}. ` +
                            `${missingShows} show(s) still missing.`
                        );
                    }
                }
            }
        }

        await client.query("COMMIT");

        console.log("Additional showtime generation completed.");
        console.log("New shows inserted:", insertedShows);
        console.log("New show seats inserted:", insertedSeats);
        console.log("Target: 8 shows per movie, per theatre, per day.");
        console.log("Days generated:", DAYS_TO_GENERATE);

    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Showtime generation failed. Changes rolled back:", error);
        process.exitCode = 1;
    } finally {
        client.release();
        await pool.end();
    }
}

addMoreShowtimes();
