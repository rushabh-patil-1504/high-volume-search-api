import dotenv from "dotenv";
import app from "./app.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log("-----------------------------------");
    console.log(" High-volume Search API");
    console.log("-----------------------------------");
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    console.log("-----------------------------------");
});

// Handle unexpected server errors
server.on("error", (error) => {
    console.error("Server error:", error);
    process.exit(1);
});

// Graceful shutdown
process.on("SIGTERM", () => {
    console.log("SIGTERM received. Shutting down server.");

    server.close(() => {
        console.log("Server closed.");
        process.exit(0);
    });
});