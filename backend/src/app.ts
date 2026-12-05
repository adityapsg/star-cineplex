import {openApiDocument} from "./config/openapi";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes";
import movieRoutes from "./routes/movieRoutes";
import theatreRoutes from "./routes/theatreRoutes";
import showRoutes from "./routes/showRoutes";
import bookingRoutes from "./routes/bookingRoutes";
import seatRoutes from "./routes/seatRoutes";
import paymentRoutes from "./routes/paymentRoutes";

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean) as string[];

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "Idempotency-Key",
  ],
}));

app.use(express.json());

// Register Scalar API Documentation
export async function registerScalarDocs() {
  const { apiReference } = await import(
    "@scalar/express-api-reference"
  );

  // OpenAPI specification
  app.get("/openapi.json", (_req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.json(openApiDocument);
  });

  // Scalar UI
  app.use(
    "/scalar",
    apiReference({
      url: "/openapi.json",
      theme: "default",
    })
  );

  console.log("Scalar API documentation registered successfully");
}

// Existing API routes
app.use("/api/auth", authRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/theatres", theatreRoutes);
app.use("/api/shows", showRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/seats", seatRoutes);
app.use("/api/payments", paymentRoutes);

app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Star Cineplex Backend is running!",
    server: "Node.js + Express + TypeScript",
    timestamp: new Date().toISOString(),
  });
});

// Root endpoint
app.get("/", (_req, res) => {
  res.json({
    message: "Welcome to Star Cineplex API",
    version: "1.0.0",
  });
});

export default app;
