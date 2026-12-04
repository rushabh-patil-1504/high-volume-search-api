CREATE TABLE delivery_status_history (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    delivery_id BIGINT UNSIGNED NOT NULL,

    old_status VARCHAR(30),

    new_status VARCHAR(30) NOT NULL,

    changed_by BIGINT UNSIGNED NOT NULL,

    changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    notes TEXT,

    CONSTRAINT fk_status_delivery
        FOREIGN KEY (delivery_id)
        REFERENCES deliveries(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_status_user
        FOREIGN KEY (changed_by)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    INDEX idx_status_delivery_date (
        delivery_id,
        changed_at DESC,
        id DESC
    ),

    INDEX idx_status_changed_by (changed_by)

) ENGINE=InnoDB;