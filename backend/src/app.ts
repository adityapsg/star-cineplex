
import movieRoutes from "./routes/movieRoutes";
import theatreRoutes from "./routes/theatreRoutes";
import showRoutes from "./routes/showRoutes";
import bookingRoutes from "./routes/bookingRoutes";
import express from "express";
import cors from "cors";
import seatRoutes from "./routes/seatRoutes";

const app = express();

const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean) as string[];

// Middleware
app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "Idempotency-Key"]
}));

app.use(express.json());

app.use("/api/movies", movieRoutes);
app.use("/api/theatres", theatreRoutes);
app.use("/api/shows", showRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/seats", seatRoutes);

app.use(express.urlencoded({ extended: true }));

// Health check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Star Cineplex Backend is running!",
        server: "Node.js + Express + TypeScript",
        timestamp: new Date().toISOString()
    });
});

// Root API
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to Star Cineplex API",
        version: "1.0.0"
    });
});

export default app;
