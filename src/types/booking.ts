
export interface Booking {
  id: string;
  movieId: number;
  movieTitle: string;
  theatreId: number;
  theatreName: string;
  showTime: string;
  seats: string[];
  customerName: string;
  phone: string;
  email: string;
  totalAmount: number;
  bookingDate: string;
  bookingNumber?: string;
  bookingStatus?: string;
  screenName?: string;
  showDate?: string;
}

export interface BackendBookingRequest {
  showId: number;
  customerName: string;
  phone: string;
  email: string;
  showSeatIds: number[];
}

export interface BackendBookingResponse {
  bookingId: number;
  bookingNumber: string;
  customerName: string;
  movieTitle: string;
  theatreName: string;
  screenName: string;
  showDate: string;
  showTime: string;
  seatNumbers: string[];
  totalAmount: number;
  bookingStatus: string;
  bookingSource: string;
  bookingDate: string;
}
