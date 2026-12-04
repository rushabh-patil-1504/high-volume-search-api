import dotenv from "dotenv";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import { faker } from "@faker-js/faker";

dotenv.config();

faker.seed(20261204);

const TOTAL_USERS = 20;
const TOTAL_CUSTOMERS = 20000;
const TOTAL_PARTNERS = 500;
const TOTAL_DELIVERIES = 100000;

const BATCH_SIZE = 500;

const cities = [
    "Vadodara",
    "Ahmedabad",
    "Surat",
    "Rajkot",
    "Mumbai",
    "Pune",
    "Delhi",
    "Bengaluru",
    "Hyderabad",
    "Jaipur",
    "Chennai",
    "Kolkata"
];

const areas = [
    "Alkapuri",
    "Manjalpur",
    "Gotri",
    "Akota",
    "Fatehgunj",
    "Vastrapur",
    "Adajan",
    "Athwa",
    "Satellite",
    "Navrangpura"
];

const packages = [
    "Electronics",
    "Clothing",
    "Books",
    "Furniture",
    "Groceries",
    "Documents",
    "Mobile Accessories",
    "Home Appliances",
    "Sports Equipment"
];

const statuses = [
    "pending",
    "assigned",
    "picked_up",
    "in_transit",
    "out_for_delivery",
    "delivered",
    "failed",
    "cancelled"
];

const priorities = [
    "low",
    "normal",
    "high",
    "urgent"
];

const deliveryProgression = [
    "pending",
    "assigned",
    "picked_up",
    "in_transit",
    "out_for_delivery",
    "delivered"
];

const randomElement = (array) =>
    array[Math.floor(Math.random() * array.length)];

const randomPhone = () =>
    `${faker.helpers.arrayElement(["6", "7", "8", "9"])}${faker.string.numeric(9)}`;

const randomDate = () =>
    faker.date.between({
        from: new Date("2026-01-01"),
        to: new Date()
    });

const chunkArray = (array, size) => {
    const chunks = [];

    for (let i = 0; i < array.length; i += size) {
        chunks.push(array.slice(i, i + size));
    }

    return chunks;
};

async function insertInBatches(
    connection,
    table,
    columns,
    records
) {
    const columnNames = columns.join(", ");

    const batches = chunkArray(records, BATCH_SIZE);

    for (let i = 0; i < batches.length; i++) {
        await connection.query(
            `INSERT INTO ${table} (${columnNames}) VALUES ?`,
            [batches[i]]
        );

        if ((i + 1) % 20 === 0 || i === batches.length - 1) {
            console.log(
                `${table}: ${Math.min(
                    (i + 1) * BATCH_SIZE,
                    records.length
                )}/${records.length}`
            );
        }
    }
}

async function seedDatabase() {
    let connection;

    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            port: Number(process.env.DB_PORT),
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log("Connected to MySQL.");
        console.log("Starting database seeding...");

        // Prevent accidental duplicate seeding.
        const [existing] = await connection.query(`
            SELECT
                (SELECT COUNT(*) FROM users) AS users_count,
                (SELECT COUNT(*) FROM customers) AS customers_count,
                (SELECT COUNT(*) FROM delivery_partners) AS partners_count,
                (SELECT COUNT(*) FROM deliveries) AS deliveries_count,
                (SELECT COUNT(*) FROM delivery_status_history) AS history_count,
                (SELECT COUNT(*) FROM audit_logs) AS audit_count
        `);

        const counts = existing[0];

        if (Object.values(counts).some(Number)) {
            throw new Error(
                "Database already contains records. Seeding stopped to prevent duplicates. Use a fresh development database."
            );
        }

        // =====================================
        // 1. GENERATE USERS
        // =====================================

        console.log("\nGenerating users...");

        const passwordHash = await bcrypt.hash(
            "Demo@12345",
            12
        );

        const userRecords = [];

        for (let i = 0; i < TOTAL_USERS; i++) {
            const role =
                i === 0
                    ? "admin"
                    : i < 5
                        ? "manager"
                        : "employee";

            userRecords.push([
                faker.person.fullName(),
                `employee${i + 1}@logisticshigh.test`,
                passwordHash,
                role,
                true
            ]);
        }

        await insertInBatches(
            connection,
            "users",
            [
                "name",
                "email",
                "password_hash",
                "role",
                "is_active"
            ],
            userRecords
        );

        const [users] = await connection.query(
            "SELECT id FROM users ORDER BY id"
        );

        const userIds = users.map(user => user.id);

        // =====================================
        // 2. GENERATE CUSTOMERS
        // =====================================

        console.log("\nGenerating customers...");

        const customerRecords = [];

        for (let i = 0; i < TOTAL_CUSTOMERS; i++) {
            customerRecords.push([
                faker.person.fullName(),
                faker.internet.email().toLowerCase(),
                randomPhone()
            ]);
        }

        await insertInBatches(
            connection,
            "customers",
            ["name", "email", "phone"],
            customerRecords
        );

        const [customers] = await connection.query(
            "SELECT id FROM customers ORDER BY id"
        );

        const customerIds = customers.map(
            customer => customer.id
        );

        // =====================================
        // 3. GENERATE DELIVERY PARTNERS
        // =====================================

        console.log("\nGenerating delivery partners...");

        const partnerRecords = [];

        for (let i = 0; i < TOTAL_PARTNERS; i++) {
            partnerRecords.push([
                faker.person.fullName(),
                `9${faker.string.numeric(9)}`,
                faker.internet.email().toLowerCase(),
                `GJ-${faker.string.numeric(2)}-${faker.string.alpha({ length: 2, casing: "upper" })}-${faker.string.numeric(4)}`,
                randomElement(cities),
                faker.datatype.boolean()
            ]);
        }

        await insertInBatches(
            connection,
            "delivery_partners",
            [
                "name",
                "phone",
                "email",
                "vehicle_number",
                "city",
                "is_available"
            ],
            partnerRecords
        );

        const [partners] = await connection.query(
            "SELECT id FROM delivery_partners ORDER BY id"
        );

        const partnerIds = partners.map(
            partner => partner.id
        );

        // =====================================
        // 4. GENERATE DELIVERIES
        // =====================================

        console.log("\nGenerating deliveries...");

        let deliveryRecords = [];
        let historyRecords = [];
        let auditRecords = [];

        let totalHistory = 0;
        let totalAudit = 0;

        for (let i = 1; i <= TOTAL_DELIVERIES; i++) {
            const customerId = randomElement(customerIds);

            const partnerId =
                faker.datatype.boolean({ probability: 0.8 })
                    ? randomElement(partnerIds)
                    : null;

            const createdBy = randomElement(userIds);

            const city = randomElement(cities);

            const recipientName = faker.person.fullName();

            const recipientPhone = randomPhone();

            const address =
                `${faker.location.buildingNumber()}, ` +
                `${randomElement(areas)}, ${city}`;

            const trackingNumber =
                `LGH-2026-${String(i).padStart(6, "0")}`;

            const priority = randomElement(priorities);

            const weight = faker.number.float({
                min: 0.1,
                max: 50,
                fractionDigits: 2
            });

            const createdAt = randomDate();

            // Choose a realistic delivery progression.
            let progression = [];

            const branch = Math.floor(Math.random() * 10);

            if (branch === 8) {
                progression = ["pending", "cancelled"];
            } else if (branch === 9) {
                progression = [
                    "pending",
                    "assigned",
                    "picked_up",
                    "in_transit",
                    "failed"
                ];
            } else {
                const finalIndex = Math.floor(
                    Math.random() * deliveryProgression.length
                );

                progression = deliveryProgression.slice(
                    0,
                    finalIndex + 1
                );
            }

            const currentStatus =
                progression[progression.length - 1];

            const updatedBy =
                progression.length > 1
                    ? createdBy
                    : null;

            const deliveryId =
                i; // Valid because this script requires an empty database.

            deliveryRecords.push([
                trackingNumber,
                customerId,
                partnerId,
                createdBy,
                updatedBy,
                recipientName,
                recipientPhone,
                address,
                city,
                faker.location.zipCode("######"),
                randomElement(packages),
                weight,
                currentStatus,
                priority,
                createdAt
            ]);

            // Initial creation audit.
            auditRecords.push([
                "delivery",
                deliveryId,
                "CREATE",
                null,
                null,
                JSON.stringify({
                    tracking_number: trackingNumber,
                    status: "pending"
                }),
                createdBy,
                createdAt
            ]);

            // Status history and status-change audit.
            for (let j = 0; j < progression.length; j++) {
                const newStatus = progression[j];

                const oldStatus =
                    j === 0 ? null : progression[j - 1];

                const changedAt = new Date(
                    createdAt.getTime() + j * 60 * 60 * 1000
                );

                historyRecords.push([
                    deliveryId,
                    oldStatus,
                    newStatus,
                    createdBy,
                    changedAt,
                    "Generated demo delivery history"
                ]);

                if (j > 0) {
                    auditRecords.push([
                        "delivery",
                        deliveryId,
                        "UPDATE",
                        "status",
                        JSON.stringify(oldStatus),
                        JSON.stringify(newStatus),
                        createdBy,
                        changedAt
                    ]);
                }
            }

            // Flush every 500 deliveries.
            if (deliveryRecords.length === BATCH_SIZE) {
                await connection.beginTransaction();

                try {
                    await connection.query(
                        `INSERT INTO deliveries (
                            tracking_number,
                            customer_id,
                            delivery_partner_id,
                            created_by,
                            updated_by,
                            recipient_name,
                            recipient_phone,
                            delivery_address,
                            city,
                            postal_code,
                            package_description,
                            weight,
                            status,
                            priority,
                            created_at
                        ) VALUES ?`,
                        [deliveryRecords]
                    );

                    await connection.query(
                        `INSERT INTO delivery_status_history (
                            delivery_id,
                            old_status,
                            new_status,
                            changed_by,
                            changed_at,
                            notes
                        ) VALUES ?`,
                        [historyRecords]
                    );

                    await connection.query(
                        `INSERT INTO audit_logs (
                            entity_type,
                            entity_id,
                            action,
                            field_name,
                            old_value,
                            new_value,
                            changed_by,
                            changed_at
                        ) VALUES ?`,
                        [auditRecords]
                    );

                    await connection.commit();

                    totalHistory += historyRecords.length;
                    totalAudit += auditRecords.length;

                } catch (error) {
                    await connection.rollback();
                    throw error;
                }

                deliveryRecords = [];
                historyRecords = [];
                auditRecords = [];

                if (i % 5000 === 0) {
                    console.log(
                        `Deliveries generated: ${i}/${TOTAL_DELIVERIES}`
                    );
                }
            }
        }

        console.log("\nAll delivery records inserted.");

        // The delivery count is divisible by BATCH_SIZE.
        console.log(`Status history records: ${totalHistory}`);
        console.log(`Audit log records: ${totalAudit}`);

        console.log("\nDatabase seeding completed successfully!");

        console.log("\nDemo login:");
        console.log("Email: employee1@logisticshigh.test");
        console.log("Password: Demo@12345");

        console.log(
            "\nIMPORTANT: Demo credentials are for local development only."
        );

    } catch (error) {
        console.error("\nSeeding failed:", error.message);
        process.exitCode = 1;

    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

seedDatabase();