
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Ticket,
  Armchair,
  Film,
  User,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getMyBookings } from "../services/bookingService";
import type { BackendBookingResponse } from "../types/booking";
import { useAuth } from "../context/AuthContext";

export default function MyTickets() {
  const [bookings, setBookings] = useState<BackendBookingResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    let active = true;

    async function loadTickets() {
      if (authLoading) return;

      if (!user) {
        setBookings([]);
        setLoading(false);
        setError("");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const result = await getMyBookings();

        if (active) {
          setBookings(result);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve your tickets."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadTickets();

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  return (
    <div className="site-shell">
      <Navbar />

      <main className="my-tickets-page section-wrap">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} />
          Back to movies
        </Link>

        <div className="my-tickets-heading">
          <span className="eyebrow">YOUR PLANS, IN ONE PLACE</span>
          <h1>
            My <em>tickets.</em>
          </h1>
          <p>Your confirmed movie bookings.</p>
        </div>

        {(authLoading || loading) && (
          <div className="tickets-empty">
            <Ticket size={30} />
            <h2>Loading your tickets...</h2>
          </div>
        )}

        {!authLoading && !user && (
          <div className="tickets-empty">
            <span className="tickets-empty-icon">
              <User size={30} />
            </span>
            <h2>Login to view your tickets</h2>
            <p>
              Sign in to your Star Cineplex account to see your
              movie bookings.
            </p>
            <Link to="/" className="btn-primary">
              <User size={17} />
              Go to Login
            </Link>
          </div>
        )}

        {error && (
          <div className="tickets-empty">
            <h2>Unable to load tickets</h2>
            <p>{error}</p>
            <button
              className="btn-primary"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}

        {!authLoading && user && !loading && !error && bookings.length === 0 && (
          <div className="tickets-empty">
            <span className="tickets-empty-icon">
              <Ticket size={30} />
            </span>
            <h2>No tickets yet</h2>
            <p>Your confirmed bookings will appear here.</p>
            <Link to="/#now-showing" className="btn-primary">
              <Film size={17} />
              Explore movies
            </Link>
          </div>
        )}

        {!loading && !error && user && bookings.length > 0 && (
          <div className="tickets-list">
            {bookings.map((booking) => (
              <article
                className="saved-ticket"
                key={booking.bookingNumber}
              >
                <div className="saved-ticket-main">
                  <div className="saved-ticket-brand">
                    <Ticket size={17} />
                    <span>STAR CINEPLEX</span>
                    <span className="ticket-status">
                      {booking.bookingStatus}
                    </span>
                  </div>

                  <h2>{booking.movieTitle}</h2>

                  <p className="saved-ticket-theatre">
                    {booking.theatreName} · {booking.screenName}
                  </p>

                  <div className="saved-ticket-details">
                    <span>
                      <CalendarDays size={15} />
                      {String(booking.showDate).slice(0, 10)}
                    </span>

                    <span>
                      <Clock3 size={15} />
                      {booking.showTime}
                    </span>

                    <span>
                      <Armchair size={15} />
                      Seats: {booking.seatNumbers.join(", ")}
                    </span>
                  </div>
                </div>

                <div className="saved-ticket-side">
                  <small>BOOKING ID</small>
                  <strong>{booking.bookingNumber}</strong>

                  <small>TOTAL AMOUNT</small>
                  <b>
                    ₹{Number(booking.totalAmount).toLocaleString("en-IN")}
                  </b>

                  <small>BOOKED BY</small>
                  <span>{booking.customerName}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
