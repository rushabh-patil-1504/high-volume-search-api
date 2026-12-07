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
    async getDeliveryHistory(deliveryId) {
    const [rows] = await pool.execute(
        `SELECT
            h.id,
            h.delivery_id,
            h.old_status,
            h.new_status,
            h.changed_by,
            u.name AS changed_by_name,
            h.changed_at,
            h.notes
         FROM delivery_status_history h
         LEFT JOIN users u ON h.changed_by = u.id
         WHERE h.delivery_id = ?
         ORDER BY h.changed_at DESC, h.id DESC`,
        [deliveryId]
    );

    return rows;
}
}

export default new AuthRepository();