import authService from "../services/auth.service.js";

class AuthController {

    async login(req, res, next) {
        try {

            const { email, password } = req.validated.body;

            const result = await authService.login(
                email,
                password
            );

            res.status(200).json({
                success: true,
                message: "Login successful",
                data: result
            });

        } catch (error) {
            next(error);
        }
    }

    async getProfile(req, res, next) {
        try {

            const user = await authService.getProfile(
                req.user.id
            );

            res.status(200).json({
                success: true,
                message: "Profile retrieved successfully",
                data: {
                    user
                }
            });

        } catch (error) {
            next(error);
        }
    }
}

export default new AuthController();