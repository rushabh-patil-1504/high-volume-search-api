import dotenv from "dotenv";
import mysql from "mysql2/promise";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const migrationDirectory = path.join(
    __dirname,
    "../database/migrations"
);

const runMigrations = async () => {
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

        await connection.query(`
            CREATE TABLE IF NOT EXISTS schema_migrations (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                migration_name VARCHAR(255) NOT NULL UNIQUE,
                executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB;
        `);

        const files = (await fs.readdir(migrationDirectory))
            .filter(file => file.endsWith(".sql"))
            .sort();

        for (const file of files) {
            const [existing] = await connection.execute(
                `SELECT id FROM schema_migrations
                 WHERE migration_name = ?`,
                [file]
            );

            if (existing.length > 0) {
                console.log(`Already executed: ${file}`);
                continue;
            }

            const filePath = path.join(migrationDirectory, file);

            const sql = await fs.readFile(filePath, "utf8");

            console.log(`Running migration: ${file}`);

            // Each migration file contains one SQL statement.
            await connection.query(sql);

            await connection.execute(
                `INSERT INTO schema_migrations (migration_name)
                 VALUES (?)`,
                [file]
            );

            console.log(`Completed: ${file}`);
        }

        console.log("All migrations completed successfully.");

    } catch (error) {
        console.error("Migration failed:", error.message);
        process.exitCode = 1;

    } finally {
        if (connection) {
            await connection.end();
        }
    }
};

runMigrations();