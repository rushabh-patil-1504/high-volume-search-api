CREATE TABLE audit_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    entity_type VARCHAR(100) NOT NULL,

    entity_id BIGINT UNSIGNED NOT NULL,

    action ENUM(
        'CREATE',
        'UPDATE',
        'DELETE'
    ) NOT NULL,

    field_name VARCHAR(100),

    old_value JSON,

    new_value JSON,

    changed_by BIGINT UNSIGNED NOT NULL,

    changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    ip_address VARCHAR(45),

    CONSTRAINT fk_audit_user
        FOREIGN KEY (changed_by)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    INDEX idx_audit_entity (
        entity_type,
        entity_id,
        changed_at DESC,
        id DESC
    ),

    INDEX idx_audit_changed_by (changed_by),

    INDEX idx_audit_changed_at (changed_at DESC)

) ENGINE=InnoDB;