
import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import { connectDatabase } from "./config/database";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // Connect PostgreSQL first
        await connectDatabase();

        // Start Express server
        app.listen(PORT, () => {
            console.log("--------------------------------------");
            console.log("STAR CINEPLEX BACKEND");
            console.log("--------------------------------------");
            console.log(`Server running: http://localhost:${PORT}`);
            console.log(`Health API: http://localhost:${PORT}/api/health`);
            console.log("--------------------------------------");
        });

    } catch (error) {
        console.error("Unable to start backend:", error);
        process.exit(1);
    }
};

startServer();
