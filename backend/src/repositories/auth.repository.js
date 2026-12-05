import pool from "../config/database.js";

class AuthRepository {

    async findUserByEmail(email) {
        const [rows] = await pool.execute(
            `SELECT
                id,
                name,
                email,
                password_hash,
                role,
                is_active
             FROM users
             WHERE email = ?
             LIMIT 1`,
            [email]
        );

        return rows[0] || null;
    }

    async findUserById(userId) {
        const [rows] = await pool.execute(
            `SELECT
                id,
                name,
                email,
                role,
                is_active
             FROM users
             WHERE id = ?
             LIMIT 1`,
            [userId]
        );

        return rows[0] || null;
    }
}

export default new AuthRepository();