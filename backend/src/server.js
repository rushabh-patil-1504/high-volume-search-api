import dotenv from "dotenv";
import app from "./app.js";
import { testDatabaseConnection } from "./config/database.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await testDatabaseConnection();

        app.listen(PORT, () => {
            console.log("-----------------------------------");
            console.log(" High-volume Search API");
            console.log("-----------------------------------");
            console.log(`Server running on port ${PORT}`);
            console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
            console.log("-----------------------------------");
        });

    } catch (error) {
        console.error("Unable to start application:", error.message);
        process.exit(1);
    }
};

startServer();