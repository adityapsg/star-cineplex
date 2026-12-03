
import { Link } from "react-router-dom";
import { PlayCircle } from "lucide-react";
import type { Movie } from "../types/movie";

interface HeroSectionProps {
    movie: Movie;
}

export default function HeroSection({ movie }: HeroSectionProps) {
    return (
        <section
            className="hero-section"
            style={{
                backgroundImage: `linear-gradient(90deg, #0b0d12 0%, rgba(11,13,18,0.95) 25%, rgba(11,13,18,0.4) 65%, rgba(11,13,18,0.1) 100%), linear-gradient(0deg, #0b0d12 0%, transparent 35%), url("${movie.banner}")`,
            }}
        >
            <div className="hero-content">
                <span className="hero-label">EXCLUSIVE SCREENING</span>

                <h1>{movie.title}</h1>

                <div className="hero-meta">
                    <span>{movie.duration}</span>
                    <span className="meta-divider">|</span>
                    <span>{movie.genre.join(" · ")}</span>
                    <span className="meta-divider">|</span>
                    <span>{movie.releaseYear}</span>
                </div>

                <p className="hero-description">{movie.description}</p>

                <div className="hero-buttons">
                    <Link to={`/theatres/${movie.id}`} className="primary-button">
                        Book Tickets
                    </Link>

                    <button className="trailer-button">
                        <PlayCircle size={19} />
                        Watch Trailer
                    </button>
                </div>
            </div>

            <div className="hero-rating">
                <span>★</span>
                {movie.rating.toFixed(1)}
            </div>
        </section>
    );
}
