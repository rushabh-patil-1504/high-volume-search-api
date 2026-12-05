import AppError from "../utils/AppError.js";

const notFoundHandler = (req, res, next) => {

    next(
        new AppError(
            `Route not found: ${req.method} ${req.originalUrl}`,
            404,
            "ROUTE_NOT_FOUND"
        )
    );
};

const errorHandler = (error, req, res, next) => {

    if (res.headersSent) {
        return next(error);
    }

    const statusCode = error.statusCode || 500;

    const response = {
        success: false,
        error: {
            code: error.code || "INTERNAL_SERVER_ERROR",
            message:
                statusCode === 500
                    ? "An unexpected error occurred"
                    : error.message
        }
    };

    if (error.code === "VALIDATION_ERROR" && error.details) {
        response.error.details = error.details;
    }

    if (statusCode >= 500) {
        console.error(error);
    }

    res.status(statusCode).json(response);
};

export {
    notFoundHandler,
    errorHandler
};