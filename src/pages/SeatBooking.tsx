
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SeatLayout from "../components/SeatLayout";
import BookingForm, { type CustomerDetails } from "../components/BookingForm";
import useBookedSeats from "../hooks/useBookedSeats";
import { getMovies } from "../services/movieService";
import { getTheatres } from "../services/theatreService";
import { getShowsByMovie } from "../services/showService";
import { createBooking } from "../services/bookingService";
import type { Booking } from "../types/booking";
import type { Show } from "../types/show";
import { ArrowLeft, Ticket, Armchair, ShieldCheck } from "lucide-react";

export default function SeatBooking() {
  const { movieId, theatreId, showTimeId } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState<any>(null);
  const [theatre, setTheatre] = useState<any>(null);
  const [show, setShow] = useState<Show | null>(null);
  const [pageLoading, setPageLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const currentShowId = Number(showTimeId);

  const {
    seats,
    selectedSeats,
    totalAmount,
    toggleSeat,
    clearSelection,
    isLoading,
    error: seatError,
  } = useBookedSeats({ showId: currentShowId });

  useEffect(() => {
    let active = true;

    async function loadBookingDetails() {
      try {
        setPageLoading(true);

        const [movies, theatres, shows] = await Promise.all([
          getMovies(),
          getTheatres(),
          getShowsByMovie(Number(movieId)),
        ]);

        if (!active) return;

        const selectedMovie = movies.find(
          (item) => item.id === Number(movieId)
        );

        const selectedTheatre = theatres.find(
          (item) => item.id === Number(theatreId)
        );

        const selectedShow = shows.find(
          (item) => item.id === currentShowId
        );

        if (
          !selectedMovie ||
          !selectedTheatre ||
          !selectedShow ||
          selectedShow.theatreId !== Number(theatreId)
        ) {
          throw new Error("Booking details not found.");
        }

        setMovie(selectedMovie);
        setTheatre(selectedTheatre);
        setShow(selectedShow);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load booking."
          );
        }
      } finally {
        if (active) setPageLoading(false);
      }
    }

    loadBookingDetails();

    return () => {
      active = false;
    };
  }, [movieId, theatreId, showTimeId]);

  async function handleBooking(details: CustomerDetails) {
    if (!movie || !theatre || !show || !selectedSeats.length || busy) return;

    setBusy(true);
    setError("");

    try {
      const result = await createBooking({
        showId: show.id,
        customerName: details.name,
        phone: details.phone,
        email: details.email,
        showSeatIds: selectedSeats.map((seat) => seat.showSeatId),
      });

      const booking: Booking = {
        id: result.bookingNumber,
        bookingNumber: result.bookingNumber,
        movieId: movie.id,
        movieTitle: result.movieTitle,
        theatreId: theatre.id,
        theatreName: result.theatreName,
        showTime: result.showTime,
        seats: result.seatNumbers,
        customerName: result.customerName,
        phone: details.phone,
        email: details.email,
        totalAmount: Number(result.totalAmount),
        bookingDate: result.bookingDate,
        bookingStatus: result.bookingStatus,
        screenName: result.screenName,
        showDate: result.showDate,
      };

      navigate("/booking-success", { state: { booking } });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Booking failed. Try again."
      );
    } finally {
      setBusy(false);
    }
  }

  if (pageLoading) {
    return (
      <div className="site-shell">
        <Navbar />
        <main className="loading-message">Loading booking details…</main>
        <Footer />
      </div>
    );
  }

  if (!movie || !theatre || !show) {
    return (
      <div className="not-found">
        <Navbar />
        <h2>{error || "Booking details not found"}</h2>
        <button onClick={() => navigate("/")}>Return home</button>
      </div>
    );
  }

  return (
    <div className="site-shell">
      <Navbar />

      <main className="seat-booking-main section-wrap">
        <button className="back-link" onClick={() => navigate(-1)}>
          <ArrowLeft size={17} /> Back to showtimes
        </button>

        <div className="booking-page-title">
          <span className="eyebrow">STEP 2 OF 3 · YOUR SEATS</span>
          <h1>Pick your <em>perfect seat.</em></h1>
          <p>
            {movie.title} <i /> {theatre.name} <i /> {show.showTime}
          </p>
        </div>

        {isLoading ? (
          <div className="loading-message">Preparing your seating plan…</div>
        ) : seatError ? (
          <div className="booking-error-message">{seatError}</div>
        ) : (
          <div className="seat-booking-content">
            <section className="seat-selection-panel">
              <div className="seat-panel-top">
                <div>
                  <span className="eyebrow">SCREEN {show.screenName}</span>
                  <h2>Choose your seats</h2>
                </div>
                <span className="seat-limit">Up to 8 seats</span>
              </div>

              <SeatLayout
                seats={seats}
                onSeatClick={(seat) => toggleSeat(seat.id)}
              />

              <p className="seat-hint">
                Tap an available seat to select or deselect it.
              </p>
            </section>

            <aside className="booking-summary">
              <div className="summary-heading">
                <Ticket />
                <h2>Your booking</h2>
              </div>

              <div className="summary-movie">
                <img src={movie.poster} alt={movie.title} />
                <div>
                  <h3>{movie.title}</h3>
                  <p>
                    {movie.duration} · {movie.genre?.slice(0, 2).join(", ")}
                  </p>
                </div>
              </div>

              <div className="summary-detail">
                <span>Cinema</span>
                <strong>{theatre.name}</strong>
              </div>

              <div className="summary-detail">
                <span>Location</span>
                <strong>{theatre.location}</strong>
              </div>

              <div className="summary-detail">
                <span>Showtime</span>
                <strong>{show.showTime}</strong>
              </div>

              <div className="summary-detail">
                <span>Selected seats</span>
                <strong>
                  {selectedSeats.length
                    ? selectedSeats.map((seat) => seat.id).join(", ")
                    : "Choose seats"}
                </strong>
              </div>

              <div className="summary-detail">
                <span><Armchair size={15} /> Tickets</span>
                <strong>{selectedSeats.length}</strong>
              </div>

              <div className="summary-total">
                <span>Total payable</span>
                <strong>₹{totalAmount.toLocaleString("en-IN")}</strong>
              </div>

              <button
                className="btn-primary full"
                disabled={!selectedSeats.length}
                onClick={() => setShowForm(true)}
              >
                Continue to details
                <ArrowLeft className="arrow-right" size={17} />
              </button>

              <button className="clear-seats" onClick={clearSelection}>
                Clear selection
              </button>

              <div className="secure-note">
                <ShieldCheck size={15} />
                Seat availability is managed by the server
              </div>
            </aside>
          </div>
        )}

        {showForm && (
          <div className="booking-modal-overlay">
            <div className="booking-modal">
              <button
                className="modal-close"
                onClick={() => !busy && setShowForm(false)}
              >
                ×
              </button>

              {error && <p className="booking-error-message">{error}</p>}
              {busy && <p>Confirming your booking…</p>}

              <BookingForm
                onSubmit={handleBooking}
                onCancel={() => !busy && setShowForm(false)}
              />
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
