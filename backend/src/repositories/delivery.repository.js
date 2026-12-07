import pool from "../config/database.js";
import AppError from "../utils/AppError.js";

class DeliveryRepository {

   async searchDeliveries(filters) {
    const {
        search,
        city,
        status,
        priority,
        partnerId,
        startDate,
        endDate,
        sortBy,
        sortOrder,
        limit,
        cursorData
    } = filters;

    const conditions = [];
    const params = [];

    if (search) {
        conditions.push(`
            MATCH(
                d.recipient_name,
                d.delivery_address,
                d.package_description
            )
            AGAINST (? IN NATURAL LANGUAGE MODE)
        `);
        params.push(search);
    }

    if (city) {
        conditions.push("d.city = ?");
        params.push(city);
    }

    if (status) {
        conditions.push("d.status = ?");
        params.push(status);
    }

    if (priority) {
        conditions.push("d.priority = ?");
        params.push(priority);
    }

    if (partnerId) {
        conditions.push("d.delivery_partner_id = ?");
        params.push(partnerId);
    }

    if (startDate) {
        conditions.push("d.created_at >= ?");
        params.push(`${startDate} 00:00:00`);
    }

    if (endDate) {
        conditions.push("d.created_at < DATE_ADD(?, INTERVAL 1 DAY)");
        params.push(endDate);
    }

    const sortColumns = {
        created_at: "d.created_at",
        tracking_number: "d.tracking_number"
    };

    const sortColumn = sortColumns[sortBy];
    const order = sortOrder === "asc" ? "ASC" : "DESC";
    const comparison = sortOrder === "asc" ? ">" : "<";

    if (cursorData) {
        conditions.push(
            `(${sortColumn}, d.id) ${comparison} (?, ?)`
        );

        params.push(cursorData.value, cursorData.id);
    }

    const whereClause = conditions.length
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

    const query = `
        SELECT
            d.id,
            d.tracking_number,
            d.customer_id,
            d.delivery_partner_id,
            d.recipient_name,
            d.recipient_phone,
            d.delivery_address,
            d.city,
            d.postal_code,
            d.package_description,
            d.weight,
            d.status,
            d.priority,
            d.created_at,
            d.updated_at
        FROM deliveries d
        ${whereClause}
        ORDER BY ${sortColumn} ${order}, d.id ${order}
        LIMIT ?
    `;

    const [rows] = await pool.execute(
        query,
        [...params, limit + 1]
    );

    const hasNextPage = rows.length > limit;

    if (hasNextPage) {
        rows.pop();
    }

    return {
        deliveries: rows,
        hasNextPage
    };
}
    async findDeliveryById(deliveryId) {

        const [rows] = await pool.execute(
            `
            SELECT
                d.*,
                c.name AS customer_name,
                c.email AS customer_email,
                dp.name AS partner_name,
                dp.phone AS partner_phone

            FROM deliveries d

            INNER JOIN customers c
                ON d.customer_id = c.id

            LEFT JOIN delivery_partners dp
                ON d.delivery_partner_id = dp.id

            WHERE d.id = ?
            LIMIT 1
            `,
            [deliveryId]
        );

        return rows[0] || null;
    }

    async updateDeliveryStatus({
    deliveryId,
    newStatus,
    changedBy,
    notes,
    ipAddress
}) {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Lock the delivery record.
        const [rows] = await connection.execute(
            `SELECT id, status
             FROM deliveries
             WHERE id = ?
             FOR UPDATE`,
            [deliveryId]
        );

        if (rows.length === 0) {
            throw new AppError(
                "Delivery record not found",
                404,
                "DELIVERY_NOT_FOUND"
            );
        }

        const delivery = rows[0];
        const oldStatus = delivery.status;

        // 2. Check allowed status transitions.
        const allowedTransitions = {
            pending: ["assigned", "cancelled"],
            assigned: ["picked_up", "cancelled"],
            picked_up: ["in_transit", "failed"],
            in_transit: ["out_for_delivery", "failed"],
            out_for_delivery: ["delivered", "failed"],
            delivered: [],
            failed: [],
            cancelled: []
        };

        if (!allowedTransitions[oldStatus]?.includes(newStatus)) {
            throw new AppError(
                `Cannot change status from ${oldStatus} to ${newStatus}`,
                400,
                "INVALID_STATUS_TRANSITION"
            );
        }

        // 3. Update delivery.
        await connection.execute(
            `UPDATE deliveries
             SET status = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [newStatus, changedBy, deliveryId]
        );

        // 4. Insert status history.
        await connection.execute(
            `INSERT INTO delivery_status_history
             (delivery_id, old_status, new_status, changed_by, notes)
             VALUES (?, ?, ?, ?, ?)`,
            [deliveryId, oldStatus, newStatus, changedBy, notes || null]
        );

        // 5. Insert audit log.
        await connection.execute(
            `INSERT INTO audit_logs
             (entity_type, entity_id, action, field_name,
              old_value, new_value, changed_by, ip_address)
             VALUES (?, ?, 'UPDATE', ?, ?, ?, ?, ?)`,
            [
                "delivery",
                deliveryId,
                "status",
                JSON.stringify(oldStatus),
                JSON.stringify(newStatus),
                changedBy,
                ipAddress || null
            ]
        );

        await connection.commit();

        return {
            deliveryId,
            previousStatus: oldStatus,
            newStatus
        };

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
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

export default new DeliveryRepository();