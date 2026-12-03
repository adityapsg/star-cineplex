
export interface CreateBookingInput {
  showId: number;
  customerName: string;
  phone: string;
  email: string;
  showSeatIds: number[];
  idempotencyKey?: string;
}

export interface BookingResponse {
  bookingNumber: string;
  movieTitle: string;
  theatreName: string;
  showTime: string;
  seatNumbers: string[];
  customerName: string;
  phone: string;
  email: string;
  totalAmount: number;
  bookingDate: string;
  bookingStatus: string;
  screenName: string;
  showDate: string;
}
