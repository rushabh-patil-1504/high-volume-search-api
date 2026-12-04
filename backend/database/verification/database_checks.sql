USE logisticshigh_db;

-- 1. Check all tables
SHOW TABLES;

-- 2. Check delivery structure
DESCRIBE deliveries;

-- 3. Check delivery indexes
SHOW INDEX FROM deliveries;

-- 4. Check foreign key relationships
SELECT
    TABLE_NAME,
    COLUMN_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = DATABASE()
AND REFERENCED_TABLE_NAME IS NOT NULL;

-- 5. Check full-text index
SHOW INDEX FROM deliveries
WHERE Index_type = 'FULLTEXT';

-- 6. Check migration history
SELECT * FROM schema_migrations
ORDER BY id;