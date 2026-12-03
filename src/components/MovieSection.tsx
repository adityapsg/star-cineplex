
import type { Movie } from "../types/movie";
import MovieCard from "./MovieCard";
import { ArrowRight } from "lucide-react";

interface MovieSectionProps {
    title: string;
    movies: Movie[];
    id?: string;
}

export default function MovieSection({
    title,
    movies,
    id,
}: MovieSectionProps) {
    if (movies.length === 0) return null;

    return (
        <section className="movie-section" id={id}>
            <div className="section-header">
                <div>
                    <span className="section-eyebrow">EXPLORE CINEMA</span>
                    <h2>{title}</h2>
                </div>

                <button className="view-all-button">
                    View All <ArrowRight size={16} />
                </button>
            </div>

            <div className="movie-grid">
                {movies.map((movie) => (
                    <MovieCard key={movie.id} movie={movie} />
                ))}
            </div>
        </section>
    );
}
