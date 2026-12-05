
import dotenv from "dotenv";
dotenv.config();

import app, { registerScalarDocs } from "./app";
import { connectDatabase } from "./config/database";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Register Scalar documentation first
    await registerScalarDocs();

    // Connect PostgreSQL
    await connectDatabase();

    // Start Express server
    app.listen(PORT, () => {
      console.log("--------------------------------------");
      console.log("STAR CINEPLEX BACKEND");
      console.log("--------------------------------------");
      console.log(`Server running: http://localhost:${PORT}`);
      console.log(`Health API: http://localhost:${PORT}/api/health`);
      console.log(`OpenAPI JSON: http://localhost:${PORT}/openapi.json`);
      console.log(`Scalar UI: http://localhost:${PORT}/scalar`);
      console.log("--------------------------------------");
    });

  } catch (error) {
    console.error("Unable to start backend:", error);
    process.exit(1);
  }
};

startServer();
