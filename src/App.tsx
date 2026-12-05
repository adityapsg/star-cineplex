
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import TheatreSelection from "./pages/TheatreSelection";
import SeatBooking from "./pages/SeatBooking";
import BookingSuccess from "./pages/BookingSuccess";
import ElevenLabsChat from "./components/ElevenLabsChat";
import MyTickets from "./pages/MyTickets";
import { AuthProvider } from "./context/AuthContext";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/theatres/:movieId" element={<TheatreSelection />} />
          <Route path="/seats/:movieId/:theatreId/:showTimeId" element={<SeatBooking />} />
          <Route path="/booking-success" element={<BookingSuccess />} />
          <Route path="/my-tickets" element={<MyTickets />} />
        </Routes>
        <ElevenLabsChat />
      </BrowserRouter>
    </AuthProvider>
  );
}
