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
            offset
        } = filters;

        let conditions = [];
        let params = [];

        // Full-text search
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

        // City filter
        if (city) {
            conditions.push("d.city = ?");
            params.push(city);
        }

        // Status filter
        if (status) {
            conditions.push("d.status = ?");
            params.push(status);
        }

        // Priority filter
        if (priority) {
            conditions.push("d.priority = ?");
            params.push(priority);
        }

        // Delivery partner filter
        if (partnerId) {
            conditions.push("d.delivery_partner_id = ?");
            params.push(partnerId);
        }

        // Start date filter
        if (startDate) {
            conditions.push("d.created_at >= ?");
            params.push(`${startDate} 00:00:00`);
        }

        // End date filter
        if (endDate) {
            conditions.push("d.created_at < DATE_ADD(?, INTERVAL 1 DAY)");
            params.push(endDate);
        }

        const whereClause = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        // Sorting whitelist
        const sortColumns = {
            created_at: "d.created_at",
            tracking_number: "d.tracking_number"
        };

        const sortColumn =
            sortColumns[sortBy] || "d.created_at";

        const order =
            sortOrder === "asc" ? "ASC" : "DESC";

        // Count matching records
        const countQuery = `
            SELECT COUNT(*) AS total
            FROM deliveries d
            ${whereClause}
        `;

        const [countResult] = await pool.execute(
            countQuery,
            params
        );

        const total = Number(countResult[0].total);

        // Fetch matching records
        const dataQuery = `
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

            ORDER BY ${sortColumn} ${order}, d.id DESC

            LIMIT ? OFFSET ?
        `;

        const [rows] = await pool.execute(
            dataQuery,
            [...params, limit, offset]
        );

        return {
            deliveries: rows,
            total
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