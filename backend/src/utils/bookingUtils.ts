
import { randomBytes } from "crypto";

export class BookingError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "BookingError";
    this.statusCode = statusCode;
  }
}

export const generateBookingNumber = (): string => {
  const randomPart = randomBytes(4).toString("hex").toUpperCase();
  return `SC${Date.now()}${randomPart}`;
};

export const normalizePhone = (phone: string): string => {
  return phone.replace(/[\s()-]/g, "");
};
