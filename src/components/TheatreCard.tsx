
import type { Theatre } from "../types/theatre";
import type { Show } from "../types/show";
import { MapPin, MonitorPlay, ChevronRight } from "lucide-react";

interface Props {
  theatre: Theatre;
  shows: Show[];
  onSelectShow: (show: Show) => void;
}


function formatShowTime(time: string) {
  const value = time.trim();

  // If the time already contains AM or PM, don't add another suffix.
  const existingPeriod = value.match(
    /^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i
  );

  if (existingPeriod) {
    return `${Number(existingPeriod[1])}:${existingPeriod[2]} ${existingPeriod[3].toUpperCase()}`;
  }

  // Convert 24-hour time (13:45:00) to 12-hour time.
  const parts = value.split(":");
  const hours = Number(parts[0]);
  const minutes = parts[1] || "00";

  if (Number.isNaN(hours)) return value;

  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;

  return `${displayHours}:${minutes} ${period}`;
}


export default function TheatreCard({
  theatre,
  shows,
  onSelectShow,
}: Props) {
  const uniqueShows = Array.from(
    new Map(
      shows.map((show) => [
        show.showTime.slice(0, 5),
        show,
      ])
    ).values()
  ).sort((a, b) => a.showTime.localeCompare(b.showTime));

  return (
    <article className="theatre-card">
      <div className="theatre-info">
        <div className="theatre-icon">
          <MonitorPlay size={22} />
        </div>

        <div>
          <h3>{theatre.name}</h3>
          <p>
            <MapPin size={14} />
            {theatre.location}
          </p>
          <span className="screen-count">
            {theatre.screens} screens · Premium experience
          </span>
        </div>
      </div>

      <div className="theatre-show-wrap">
        <span className="showtime-label">SELECT A SHOWTIME</span>

        <div className="theatre-showtimes">
          {uniqueShows.map((show) => (
            <button
              className="showtime-button"
              key={show.id}
              onClick={() => onSelectShow(show)}
            >
              <b>{formatShowTime(show.showTime)}</b>
              <span>₹{show.ticketPrice}</span>
              <ChevronRight size={14} />
            </button>
          ))}

          {uniqueShows.length === 0 && (
            <span>No showtimes available.</span>
          )}
        </div>
      </div>
    </article>
  );
}
