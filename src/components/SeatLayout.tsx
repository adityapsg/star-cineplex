
import type { Seat as SeatType } from "../types/seat";
import Seat from "./Seat";

interface SeatLayoutProps {
    seats: SeatType[];
    onSeatClick: (seat: SeatType) => void;
}

export default function SeatLayout({
    seats,
    onSeatClick,
}: SeatLayoutProps) {
    const rows = [...new Set(seats.map((seat) => seat.row))];

    return (
        <div className="seat-layout-container">
            <div className="cinema-screen">
                <div className="screen-glow" />
                <span>SCREEN</span>
            </div>

            <div className="seat-legend">
                <div>
                    <span className="legend-seat available" />
                    Available
                </div>

                <div>
                    <span className="legend-seat selected" />
                    Selected
                </div>

                <div>
                    <span className="legend-seat booked" />
                    Booked
                </div>
            </div>

            <div className="seat-grid">
                {rows.map((row) => (
                    <div className="seat-row" key={row}>
                        <span className="row-label">{row}</span>

                        {seats
                            .filter((seat) => seat.row === row)
                            .map((seat) => (
                                <Seat
                                    key={seat.id}
                                    seat={seat}
                                    onClick={onSeatClick}
                                />
                            ))}

                        <span className="row-label">{row}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
