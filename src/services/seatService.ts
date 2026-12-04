
import type { BackendSeat } from "../types/seat";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

interface SeatApiResponse {
  success: boolean;
  showId: number;
  count: number;
  data: BackendSeat[];
  message?: string;
}

export async function getSeatsByShow(
  showId: number
): Promise<BackendSeat[]> {
  const response = await fetch(`${API_URL}/seats/${showId}`);

  const result: SeatApiResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load seats.");
  }

  return result.data.map((seat) => ({
    ...seat,
    id: Number(seat.id),
    showSeatId: Number(seat.showSeatId),
    screenId: Number(seat.screenId),
    number: Number(seat.number),
    price: Number(seat.price),
    status: seat.status.toLowerCase(),
  }));
}
