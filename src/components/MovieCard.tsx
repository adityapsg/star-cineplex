
import type { Movie } from "../types/movie";
import { Star } from "lucide-react";
import { Link } from "react-router-dom";

interface MovieCardProps {
    movie: Movie;
}

export default function MovieCard({ movie }: MovieCardProps) {
    return (
        <article className="movie-card">
            <div className="movie-poster-wrapper">
                <img
                    src={movie.poster}
                    alt={movie.title}
                    className="movie-poster"
                />

                <div className="movie-overlay">
                    <Link
                        to={`/theatres/${movie.id}`}
                        className="book-button"
                    >
                        Book Tickets
                    </Link>
                </div>
            </div>

            <div className="movie-info">
                <h3>{movie.title}</h3>

                <p className="movie-meta">
                    {movie.releaseYear} · {movie.genre.join(" / ")}
                </p>

                <div className="movie-bottom">
                    <Link
                        to={`/theatres/${movie.id}`}
                        className="card-book-button"
                    >
                        Book
                    </Link>

                    <div className="movie-rating">
                        <Star size={14} fill="currentColor" />
                        <span>{movie.rating.toFixed(1)}</span>
                    </div>
                </div>
            </div>
        </article>
    );
}
