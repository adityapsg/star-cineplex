
import type {
  BackendBookingRequest,
  BackendBookingResponse,
} from "../types/booking";

const API_URL = "http://localhost:5000/api";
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
    // Booking is still successful even if browser storage is unavailable.
  }
}

export async function createBooking(
  request: BackendBookingRequest
): Promise<BackendBookingResponse> {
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

  const response = await fetch(`${API_URL}/bookings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": pendingRequest.key,
    },
    body: requestBody,
  });

  const result: ApiResponse<BackendBookingResponse> =
    await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Booking failed.");
  }

  pendingRequest = undefined;

  if (result.data.bookingNumber) {
    saveBookingNumber(result.data.bookingNumber);
  }

  return result.data;
}

export async function getMyBookings(): Promise<BackendBookingResponse[]> {
  let bookingNumbers: string[];

  try {
    bookingNumbers = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );
  } catch {
    return [];
  }

  if (!Array.isArray(bookingNumbers) || bookingNumbers.length === 0) {
    return [];
  }

  const results = await Promise.all(
    bookingNumbers.map(async (bookingNumber) => {
      const response = await fetch(
        `${API_URL}/bookings/${encodeURIComponent(bookingNumber)}`
      );

      const result: ApiResponse<BackendBookingResponse> =
        await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || `Unable to load booking ${bookingNumber}.`
        );
      }

      return result.data;
    })
  );

  return results;
}
