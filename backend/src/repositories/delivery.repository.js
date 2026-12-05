import pool from "../config/database.js";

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
}

export default new DeliveryRepository();