export interface BookingResponse {
  bookingNumber: string;
  movieTitle: string;
  theatreName: string;
  showTime: string;
  seatNumbers: string[];
  customerName: string;
  phone: string;
  email: string;
  totalAmount: number | string;
  bookingDate: string | Date;
  bookingStatus: string;
  screenName: string;
  showDate: string;
}