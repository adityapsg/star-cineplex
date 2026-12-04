
import type { Show } from "../types/show";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export async function getShowsByMovie(
  movieId: number
): Promise<Show[]> {
  const response = await fetch(`${API_URL}/shows/${movieId}`);
  const result: ApiResponse<Show[]> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load showtimes.");
  }

  return result.data.map((show) => ({
    ...show,
    id: Number(show.id),
    movieId: Number(show.movieId),
    theatreId: Number(show.theatreId),
    screenId: Number(show.screenId),
    ticketPrice: Number(show.ticketPrice),
  }));
}

export async function getShowById(id: number): Promise<Show> {
  const response = await fetch(`${API_URL}/movies`);
  const result: ApiResponse<{ id: number }[]> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error("Failed to load movies.");
  }

  for (const movie of result.data) {
    const shows = await getShowsByMovie(Number(movie.id));
    const show = shows.find((item) => item.id === id);

    if (show) return show;
  }

  throw new Error("Show not found.");
}
