import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import deliveryRoutes from "./routes/delivery.routes.js";
import authRoutes from "./routes/auth.routes.js";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./config/swagger.js";
import {
    notFoundHandler,
    errorHandler
} from "./middleware/error.middleware.js";

const app = express();

// Security middleware
app.use(helmet());

app.use(cors());

app.use(express.json({
    limit: "1mb"
}));

// General API rate limiter
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false
});

app.use("/api", limiter);

// Health check
app.get("/api/v1/health", (req, res) => {

    res.status(200).json({
        success: true,
        message: "High-volume Search API is running",
        timestamp: new Date().toISOString()
    });

});

// Authentication routes
app.use("/api/v1/auth", authRoutes);

//Delivery routes
app.use("/api/v1/deliveries", deliveryRoutes);

app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument)
);
// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);



export default app;