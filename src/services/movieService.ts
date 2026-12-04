
import type { Movie } from "../types/movie";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

let cachedMovies: Movie[] = [];

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export async function getMovies(): Promise<Movie[]> {
  const response = await fetch(`${API_URL}/movies`);

  if (!response.ok) {
    throw new Error("Unable to fetch movies from backend.");
  }

  const result: ApiResponse<Movie[]> = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Unable to fetch movies.");
  }

  cachedMovies = result.data;

  return cachedMovies;
}

export function getMovieById(id: number): Movie | undefined {
  return cachedMovies.find((movie) => movie.id === id);
}
