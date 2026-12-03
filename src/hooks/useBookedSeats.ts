
import { useEffect, useMemo, useState } from "react";
import type { Seat, SeatStatus } from "../types/seat";
import { getSeatsByShow } from "../services/seatService";

interface Props {
  showId: number;
}

export default function useBookedSeats({ showId }: Props) {
  const [base, setBase] = useState<Seat[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;

    setLoading(true);
    setError("");
    setSelected([]);

    getSeatsByShow(showId)
      .then((data) => {
        if (!live) return;

        setBase(
          data.map((seat) => ({
            id: seat.seatNumber,
            seatRecordId: seat.id,
            showSeatId: seat.showSeatId,
            row: seat.row,
            number: seat.number,
            status: (
              seat.status.toLowerCase() === "available"
                ? "available"
                : "booked"
            ) as SeatStatus,
            price: Number(seat.price),
          }))
        );
      })
      .catch((err) => {
        if (live) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load seats. Please refresh."
          );
        }
      })
      .finally(() => {
        if (live) setLoading(false);
      });

    return () => {
      live = false;
    };
  }, [showId]);

  const seats = useMemo(
    () =>
      base.map((seat) => ({
        ...seat,
        status: selected.includes(seat.id)
          ? ("selected" as const)
          : seat.status,
      })),
    [base, selected]
  );

  const toggleSeat = (id: string) => {
    const seat = base.find((item) => item.id === id);

    if (!seat || seat.status === "booked") return;

    setSelected((current) => {
      if (current.includes(id)) {
        return current.filter((item) => item !== id);
      }

      if (current.length >= 8) return current;

      return [...current, id];
    });
  };

  const selectedSeats = seats.filter(
    (seat) => seat.status === "selected"
  );

  const totalAmount = selectedSeats.reduce(
    (total, seat) => total + seat.price,
    0
  );

  return {
    seats,
    selectedSeats,
    totalAmount,
    toggleSeat,
    clearSelection: () => setSelected([]),
    isLoading,
    error,
  };
}
