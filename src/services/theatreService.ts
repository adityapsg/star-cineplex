
import type { Theatre } from "../types/theatre";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

let cachedTheatres: Theatre[] = [];

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export async function getTheatres(): Promise<Theatre[]> {
  const response = await fetch(`${API_URL}/theatres`);

  if (!response.ok) {
    throw new Error("Unable to fetch theatres from backend.");
  }

  const result: ApiResponse<Theatre[]> = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Unable to fetch theatres.");
  }

  cachedTheatres = result.data;

  return cachedTheatres;
}

export function getTheatreById(id: number): Theatre {
  const theatre = cachedTheatres.find((item) => item.id === id);

  if (!theatre) {
    throw new Error("Theatre not found. Load theatres first.");
  }

  return theatre;
}
