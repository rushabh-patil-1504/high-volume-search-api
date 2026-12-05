import jwt from "jsonwebtoken";

import AppError from "../utils/AppError.js";

const authenticate = (req, res, next) => {

    try {

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new AppError(
                "Authentication token is required",
                401,
                "TOKEN_MISSING"
            );
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            throw new AppError(
                "Authentication token is required",
                401,
                "TOKEN_MISSING"
            );
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ["HS256"],
                issuer: "logisticshigh-api",
                audience: "logisticshigh-users"
            }
        );

        req.user = {
            id: Number(decoded.sub),
            role: decoded.role,
            email: decoded.email
        };

        if (!Number.isInteger(req.user.id) || req.user.id <= 0) {
            throw new AppError(
                "Invalid authentication token",
                401,
                "INVALID_TOKEN"
            );
        }

        next();

    } catch (error) {

        if (error instanceof AppError) {
            return next(error);
        }

        if (
            error.name === "TokenExpiredError" ||
            error.name === "JsonWebTokenError" ||
            error.name === "NotBeforeError"
        ) {
            return next(
                new AppError(
                    "Invalid or expired authentication token",
                    401,
                    "INVALID_TOKEN"
                )
            );
        }

        next(error);
    }
};

export default authenticate;