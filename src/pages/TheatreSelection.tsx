
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import TheatreCard from "../components/TheatreCard";

import { getMovies } from "../services/movieService";
import { getTheatres } from "../services/theatreService";
import { getShowsByMovie } from "../services/showService";

import type { Movie } from "../types/movie";
import type { Theatre } from "../types/theatre";
import type { Show } from "../types/show";

import { ArrowLeft, CalendarDays, Ticket } from "lucide-react";

export default function TheatreSelection() {
  const { movieId } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState<Movie | null>(null);
  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [shows, setShows] = useState<Show[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        setIsLoading(true);
        setError("");

        const id = Number(movieId);

        if (!Number.isInteger(id) || id <= 0) {
          throw new Error("Invalid movie ID.");
        }

        const [movieList, theatreList, showList] = await Promise.all([
          getMovies(),
          getTheatres(),
          getShowsByMovie(id),
        ]);

        if (!active) return;

        const selectedMovie =
          movieList.find((item) => Number(item.id) === id) ?? null;

        if (!selectedMovie) {
          setMovie(null);
          setTheatres([]);
          setShows([]);
          setError("Movie not found.");
          return;
        }

        setMovie(selectedMovie);
        setTheatres(theatreList);
        setShows(showList);
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load movie details."
        );
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [movieId]);

  const select = (show: Show) => {
    if (!movie) return;

    navigate(`/seats/${movie.id}/${show.theatreId}/${show.id}`);
  };

  return (
    <div className="site-shell">
      <Navbar />

      <main className="theatre-main section-wrap">
        <button className="back-link" onClick={() => navigate("/")}>
          <ArrowLeft size={17} />
          All movies
        </button>

        {isLoading ? (
          <div className="empty-state">
            <p>Loading movie and theatre details...</p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <h3>{error}</h3>
            <button onClick={() => navigate("/")}>Back to movies</button>
          </div>
        ) : movie ? (
          <>
            <div className="show-movie-head">
              <img src={movie.poster} alt={movie.title} />

              <div>
                <span className="eyebrow">CHOOSE YOUR EXPERIENCE</span>

                <h1>{movie.title}</h1>

                <p>
                  {movie.genre.join(" · ")}
                  <i />
                  {movie.duration}
                  <i />
                  {movie.releaseYear}
                </p>

                <div className="show-date">
                  <CalendarDays size={16} />
                  Today ·{" "}
                  {new Date().toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </div>
              </div>
            </div>

            <div className="section-top compact">
              <div>
                <div className="eyebrow">AVAILABLE NEAR YOU</div>
                <h2>
                  Select a <em>cinema.</em>
                </h2>
              </div>

              <span className="results-count">
                {theatres.length} premium locations
              </span>
            </div>

            <div className="theatre-list">
              {theatres.map((theatre) => (
                <TheatreCard
                  key={theatre.id}
                  theatre={theatre}
                  shows={shows.filter(
                    (show) => show.theatreId === theatre.id
                  )}
                  onSelectShow={select}
                />
              ))}
            </div>

            {theatres.length === 0 && (
              <div className="empty-state">
                <Ticket />
                <h3>No theatres available</h3>
                <p>There are currently no theatres to display.</p>
              </div>
            )}

            <div className="local-note">
              <Ticket size={16} />
              Live booking mode · showtimes and theatres are loaded
              from your backend.
            </div>
          </>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
