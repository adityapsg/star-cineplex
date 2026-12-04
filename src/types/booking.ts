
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

export interface PaymentOrderRequest {
  showId: number;
  customerName: string;
  phone: string;
  email: string;
  showSeatIds: number[];
}

export interface PaymentOrderResponse {
  orderId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
  bookingNumber: string;
  customerName?: string;
  phone?: string;
  email?: string;
  seatNumbers?: string[];
  totalAmount?: number;
  expiresInMinutes?: number;
}

export interface RazorpayPaymentResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface PaymentVerificationResponse {
  bookingNumber: string;
  paymentId: string;
  bookingStatus: string;
  paymentStatus: string;
  booking: {
    bookingNumber: string;
    movieTitle: string;
    theatreName: string;
    screenName: string;
    showDate: string;
    showTime: string;
    seatNumbers: string[];
    customerName: string;
    phone: string;
    email: string;
    totalAmount: number;
    bookingDate: string;
    bookingStatus: string;
  };
}
