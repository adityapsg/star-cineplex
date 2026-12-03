
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import type { Booking } from "../types/booking";
import { CheckCircle2, Ticket, Home } from "lucide-react";

export default function BookingSuccess() {
  const location = useLocation();
  const navigate = useNavigate();

  const booking = location.state?.booking as Booking | undefined;

  if (!booking) {
    return (
      <div className="not-found">
        <Navbar />
        <h2>Booking not found</h2>
        <button onClick={() => navigate("/")}>Return Home</button>
      </div>
    );
  }

  return (
    <div className="success-page">
      <Navbar />

      <main className="success-main">
        <div className="success-card">
          <div className="success-icon">
            <CheckCircle2 size={54} />
          </div>

          <span className="section-eyebrow">BOOKING CONFIRMED</span>
          <h1>You're going to the movies!</h1>

          <p className="success-description">
            Your tickets have been successfully booked.
          </p>

          <div className="ticket-card">
            <div className="ticket-header">
              <Ticket size={20} />
              <span>STAR CINEPLEX</span>
            </div>

            <h2>{booking.movieTitle}</h2>

            <div className="ticket-details">
              <div>
                <span>Theatre</span>
                <strong>{booking.theatreName}</strong>
              </div>

              <div>
                <span>Show Time</span>
                <strong>{booking.showTime}</strong>
              </div>

              <div>
                <span>Seats</span>
                <strong>{booking.seats.join(", ")}</strong>
              </div>

              <div>
                <span>Booking ID</span>
                <strong>{booking.bookingNumber || booking.id}</strong>
              </div>

              <div>
                <span>Name</span>
                <strong>{booking.customerName}</strong>
              </div>

              <div>
                <span>Total Amount</span>
                <strong>₹{booking.totalAmount.toLocaleString("en-IN")}</strong>
              </div>
            </div>

            <div className="ticket-footer">
              <span>Enjoy your movie!</span>
            </div>
          </div>

          <button className="home-button" onClick={() => navigate("/")}>
            <Home size={17} />
            Back to Home
          </button>
        </div>
      </main>

      <Footer />
    </div>
  );
}
