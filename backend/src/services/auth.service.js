import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import authRepository from "../repositories/auth.repository.js";
import AppError from "../utils/AppError.js";

const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error(
            "JWT_SECRET must contain at least 32 characters"
        );
    }

    return secret;
};

class AuthService {

    async login(email, password) {

        // Find employee
        const user = await authRepository.findUserByEmail(email);

        if (!user) {
            throw new AppError(
                "Invalid email or password",
                401,
                "INVALID_CREDENTIALS"
            );
        }

        // Check account status
        if (!user.is_active) {
            throw new AppError(
                "Your account is inactive",
                403,
                "ACCOUNT_INACTIVE"
            );
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            throw new AppError(
                "Invalid email or password",
                401,
                "INVALID_CREDENTIALS"
            );
        }

        // Generate JWT
        const token = jwt.sign(
            {
                role: user.role,
                email: user.email
            },
            getJwtSecret(),
            {
                subject: String(user.id),
                expiresIn: process.env.JWT_EXPIRES_IN || "1d",
                algorithm: "HS256",
                issuer: "logisticshigh-api",
                audience: "logisticshigh-users"
            }
        );

        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            token
        };
    }

    async getProfile(userId) {

        const user = await authRepository.findUserById(userId);

        if (!user || !user.is_active) {
            throw new AppError(
                "User account not found or inactive",
                401,
                "USER_NOT_FOUND"
            );
        }

        return user;
    }
    async getDeliveryHistory(deliveryId) {
    const delivery = await deliveryRepository.findDeliveryById(deliveryId);

    if (!delivery) {
        throw new AppError(
            "Delivery record not found",
            404,
            "DELIVERY_NOT_FOUND"
        );
    }

    return await deliveryRepository.getDeliveryHistory(deliveryId);
}
}

export default new AuthService();