
import type { Seat as SeatType } from "../types/seat";

interface SeatProps {
    seat: SeatType;
    onClick: (seat: SeatType) => void;
}

export default function Seat({ seat, onClick }: SeatProps) {
    return (
        <button
            className={`seat seat-${seat.status}`}
            disabled={seat.status === "booked"}
            onClick={() => onClick(seat)}
            title={`${seat.row}${seat.number} - ${seat.status}`}
        >
            {seat.number}
        </button>
    );
}
