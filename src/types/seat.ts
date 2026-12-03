
export type SeatStatus = "available" | "selected" | "booked";

export interface BackendSeat {
  id: number;
  showSeatId: number;
  screenId: number;
  seatNumber: string;
  row: string;
  number: number;
  seatType: string;
  status: string;
  price: number;
}

export interface Seat {
  id: string;
  seatRecordId: number;
  showSeatId: number;
  row: string;
  number: number;
  status: SeatStatus;
  price: number;
}
