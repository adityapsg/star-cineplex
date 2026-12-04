import { getAuthHeaders } from "./authService";
import type {
  BackendBookingResponse,
  PaymentOrderRequest,
  PaymentOrderResponse,
  RazorpayPaymentResponse,
  PaymentVerificationResponse,
} from "../types/booking";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const STORAGE_KEY = "starCineplexBookingNumbers";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

let pendingRequest:
  | {
      request: string;
      key: string;
    }
  | undefined;

function saveBookingNumber(bookingNumber: string) {
  try {
    const saved: string[] = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (!saved.includes(bookingNumber)) {
      saved.unshift(bookingNumber);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Booking is still successful if browser storage is unavailable.
  }
}

export async function createPaymentOrder(
  request: PaymentOrderRequest
): Promise<PaymentOrderResponse> {
  if (!request.showSeatIds.length) {
    throw new Error("Please select at least one seat.");
  }

  const requestBody = JSON.stringify(request);

  if (!pendingRequest || pendingRequest.request !== requestBody) {
    pendingRequest = {
      request: requestBody,
      key: crypto.randomUUID(),
    };
  }

  const response = await fetch(`${API_URL}/payments/order`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Idempotency-Key": pendingRequest.key,
    ...getAuthHeaders(),
  },
  body: requestBody,
});
  const result: ApiResponse<PaymentOrderResponse> =
    await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to create payment order.");
  }

  return result.data;
}


export async function verifyPayment(
  payment: RazorpayPaymentResponse
): Promise<PaymentVerificationResponse> {
  const response = await fetch(`${API_URL}/payments/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payment),
  });

  const result: ApiResponse<PaymentVerificationResponse> =
    await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Payment verification failed.");
  }

  pendingRequest = undefined;

  return result.data;
}

export async function getMyBookings(): Promise<BackendBookingResponse[]> {
  const response = await fetch(`${API_URL}/bookings/my`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
  });

  if (response.status === 401) {
    throw new Error("Please log in to view your tickets.");
  }

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to fetch your tickets.");
  }

  return result.data;
}
 