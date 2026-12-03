
import { useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { movies } from "../data/movies";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  Star,
  Play,
  ChevronRight,
  ChevronLeft,
  Search,
  MapPin,
  Clock3,
  Ticket,
  ArrowUpRight,
} from "lucide-react";

export default function Home() {
  const [params] = useSearchParams();
  const [genre, setGenre] = useState("All");
  const [tab, setTab] = useState<"now-showing" | "coming-soon">("now-showing");
  const [heroIndex, setHeroIndex] = useState(0);
  const [search, setSearch] = useState(params.get("q") ?? "");

  const genres = [
    "All",
    "Action",
    "Sci-Fi",
    "Adventure",
    "Thriller",
    "Drama",
    "Animation",
  ];

  const featured = movies
    .filter((m) => m.status === "now-showing")
    .slice(0, 4);

  const list = useMemo(
    () =>
      movies
        .filter((m) => m.status === tab)
        .filter((m) => genre === "All" || m.genre.includes(genre))
        .filter((m) =>
          m.title.toLowerCase().includes(search.toLowerCase())
        ),
    [tab, genre, search]
  );

  const hero = featured[heroIndex % featured.length];

  if (!hero) {
    return (
      <div className="site-shell">
        <Navbar />
        <main className="loading-message">
          No featured movies are currently available.
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="site-shell">
      <Navbar />

      <main>
        <section
          className="hero"
          style={{
            backgroundImage: `linear-gradient(90deg,#080b12 0%,rgba(8,11,18,.94) 28%,rgba(8,11,18,.42) 65%,rgba(8,11,18,.1)),linear-gradient(0deg,#080b12 0%,transparent 45%),url("${hero.banner}")`,
          }}
        >
          <div className="hero-inner">
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="eyebrow-line" />
                NOW PLAYING · FEATURED FILM
              </div>

              <h1>{hero.title}</h1>

              <div className="hero-meta">
                <span>
                  <Star size={15} fill="currentColor" />
                  {hero.rating.toFixed(1)}
                </span>
                <i />
                {hero.releaseYear}
                <i />
                {hero.duration}
                <i />
                {hero.genre.slice(0, 2).join(" · ")}
              </div>

              <p>{hero.description}</p>

              <div className="hero-actions">
                <Link className="btn-primary" to={`/theatres/${hero.id}`}>
                  <Ticket size={18} />
                  Book tickets
                </Link>

                <a className="btn-ghost" href="#now-showing">
                  <Play size={17} />
                  Explore movies
                </a>
              </div>
            </div>

            <div className="hero-controls">
              <button
                onClick={() =>
                  setHeroIndex(
                    (heroIndex + featured.length - 1) % featured.length
                  )
                }
                aria-label="Previous featured movie"
              >
                <ChevronLeft />
              </button>

              <span>
                {String(heroIndex + 1).padStart(2, "0")}
                <i />
                {String(featured.length).padStart(2, "0")}
              </span>

              <input
                className="hero-slider"
                aria-label="Featured movie slider"
                type="range"
                min="0"
                max={featured.length - 1}
                step="1"
                value={heroIndex}
                onChange={(e) => setHeroIndex(Number(e.target.value))}
              />

              <button
                onClick={() =>
                  setHeroIndex((heroIndex + 1) % featured.length)
                }
                aria-label="Next featured movie"
              >
                <ChevronRight />
              </button>
            </div>
          </div>

          <div className="hero-bottom">
            <span>
              <span className="live-dot" />
              THE CINEMA, REIMAGINED
            </span>
            <span>CURATED FOR THE BIG SCREEN</span>
          </div>
        </section>

        <section className="quick-info">
          <div>
            <MapPin />
            <span>
              <b>Find your cinema</b>
              <small>Premium theatres across Chennai</small>
            </span>
          </div>

          <div>
            <Clock3 />
            <span>
              <b>Flexible showtimes</b>
              <small>Morning to late-night shows</small>
            </span>
          </div>

          <div>
            <Ticket />
            <span>
              <b>Instant confirmation</b>
              <small>Your tickets, just a few clicks away</small>
            </span>
          </div>
        </section>

        <section className="catalog section-wrap" id="now-showing">
          <div className="section-top">
            <div>
              <div className="eyebrow">YOUR NEXT MOVIE NIGHT</div>
              <h2>
                Find your <em>movie.</em>
              </h2>
              <p>
                Big stories. Bigger screens. Pick your next experience.
              </p>
            </div>

            <div className="catalog-search">
              <Search size={17} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search movies, genres..."
              />
            </div>
          </div>

          <div className="catalog-toolbar">
            <div className="tabs">
              <button
                className={tab === "now-showing" ? "active" : ""}
                onClick={() => {
                  setTab("now-showing");
                  setGenre("All");
                }}
              >
                Now showing
                <span>
                  {movies.filter((m) => m.status === "now-showing").length}
                </span>
              </button>

              <button
                className={tab === "coming-soon" ? "active" : ""}
                onClick={() => {
                  setTab("coming-soon");
                  setGenre("All");
                }}
              >
                Coming soon
                <span>
                  {movies.filter((m) => m.status === "coming-soon").length}
                </span>
              </button>
            </div>

            <div className="genre-scroll">
              {genres.map((g) => (
                <button
                  key={g}
                  onClick={() => setGenre(g)}
                  className={
                    genre === g ? "genre-chip selected" : "genre-chip"
                  }
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="movie-grid">
            {list.map((movie) => (
              <article className="movie-tile" key={movie.id}>
                <Link
                  to={
                    movie.status === "now-showing"
                      ? `/theatres/${movie.id}`
                      : "#coming-soon"
                  }
                  className="poster-wrap"
                >
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    loading="lazy"
                    onError={(e) => {
                      const img = e.currentTarget;
                      img.onerror = null;
                      img.src =
                        "https://images.unsplash.com/photo-1489599849927-2ee91c81e3fd?w=700&q=85&fit=crop";
                      img.classList.add("poster-fallback");
                    }}
                  />

                  <span className="poster-overlay" />

                  <span className="poster-rating">
                    {movie.rating > 0 ? (
                      <>
                        <Star size={13} fill="currentColor" />
                        {movie.rating.toFixed(1)}
                      </>
                    ) : (
                      "COMING SOON"
                    )}
                  </span>

                  <span className="poster-cta">
                    {movie.status === "now-showing"
                      ? "Book tickets"
                      : "Coming soon"}
                    <ArrowUpRight size={15} />
                  </span>
                </Link>

                <div className="movie-info">
                  <div className="movie-title-line">
                    <h3>{movie.title}</h3>
                    <span>{movie.releaseYear}</span>
                  </div>

                  <p>
                    {movie.genre.slice(0, 2).join(" · ")}
                    <i />
                    {movie.duration}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {list.length === 0 && (
            <div className="empty-state">
              <Search />
              <h3>No movies found</h3>
              <p>Try another title or genre.</p>
              <button
                onClick={() => {
                  setSearch("");
                  setGenre("All");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <section className="experience" id="experience">
          <div className="experience-art">
            <div className="art-ring" />
            <div className="art-copy">
              <span>MORE THAN A MOVIE</span>
              <strong>
                Feel every
                <br />
                frame.
              </strong>
              <small>STAR CINEPLEX · PREMIUM EXPERIENCE</small>
            </div>
          </div>

          <div className="experience-copy">
            <div className="eyebrow">THE STAR EXPERIENCE</div>

            <h2>
              Make movie night
              <br />
              <em>an occasion.</em>
            </h2>

            <p>
              Settle into the perfect seat, enjoy crystal-clear sound and
              let the story take over. Your next favourite memory starts
              here.
            </p>

            <div className="experience-points">
              <span>
                01 <b>Immersive screens</b>
              </span>
              <span>
                02 <b>Comfort-first seating</b>
              </span>
              <span>
                03 <b>Effortless booking</b>
              </span>
            </div>

            <Link to="/#now-showing" className="text-link">
              Explore all movies <ArrowUpRight size={16} />
            </Link>
          </div>
        </section>

        <section className="my-bookings-section" id="my-bookings">
          <div className="booking-strip">
            <div>
              <span className="eyebrow">YOUR PLANS, IN ONE PLACE</span>
              <h2>
                Your movie <em>tickets.</em>
              </h2>
              <p>
                View your confirmed bookings using your registered phone
                number.
              </p>
            </div>

            <Link to="/my-tickets" className="btn-primary">
              View My Tickets <ChevronRight size={18} />
            </Link>
          </div>

          <div className="no-bookings">
            <Ticket />
            <span>
              Your confirmed tickets are stored securely in Star
              Cineplex. View them using your booking phone number.
            </span>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
