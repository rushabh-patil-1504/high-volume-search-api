import express from "express";
import rateLimit from "express-rate-limit";
import authorize from "../middleware/role.middleware.js";

import authController from "../controllers/auth.controller.js";

import authenticate from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";

import { loginSchema } from "../validators/auth.validator.js";

const router = express.Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        error: {
            code: "LOGIN_RATE_LIMIT",
            message: "Too many login attempts. Try again later."
        }
    }
});

// Login
router.post(
    "/login",
    loginLimiter,
    validate(loginSchema),
    authController.login
);

// Get logged-in employee profile
router.get(
    "/me",
    authenticate,
    authController.getProfile
);

// Admin-only test route
router.get(
    "/admin-test",
    authenticate,
    authorize("admin"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Admin access granted"
        });
    }
);

export default router;