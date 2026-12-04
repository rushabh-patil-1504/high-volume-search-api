CREATE TABLE deliveries (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    tracking_number VARCHAR(50) NOT NULL UNIQUE,

    customer_id BIGINT UNSIGNED NOT NULL,

    delivery_partner_id BIGINT UNSIGNED NULL,

    created_by BIGINT UNSIGNED NOT NULL,

    updated_by BIGINT UNSIGNED NULL,

    recipient_name VARCHAR(150) NOT NULL,

    recipient_phone VARCHAR(20) NOT NULL,

    delivery_address TEXT NOT NULL,

    city VARCHAR(100) NOT NULL,

    postal_code VARCHAR(10),

    package_description VARCHAR(255),

    weight DECIMAL(10,2) NOT NULL DEFAULT 0,

    status ENUM(
        'pending',
        'assigned',
        'picked_up',
        'in_transit',
        'out_for_delivery',
        'delivered',
        'failed',
        'cancelled'
    ) NOT NULL DEFAULT 'pending',

    priority ENUM(
        'low',
        'normal',
        'high',
        'urgent'
    ) NOT NULL DEFAULT 'normal',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_delivery_customer
        FOREIGN KEY (customer_id)
        REFERENCES customers(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_delivery_partner
        FOREIGN KEY (delivery_partner_id)
        REFERENCES delivery_partners(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_delivery_created_by
        FOREIGN KEY (created_by)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_delivery_updated_by
        FOREIGN KEY (updated_by)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    INDEX idx_delivery_customer (customer_id),

    INDEX idx_delivery_partner (delivery_partner_id),

    INDEX idx_delivery_status_created (
        status,
        created_at DESC,
        id DESC
    ),

    INDEX idx_delivery_city_status_created (
        city,
        status,
        created_at DESC,
        id DESC
    ),

    INDEX idx_delivery_partner_status (
        delivery_partner_id,
        status,
        created_at DESC,
        id DESC
    ),

    INDEX idx_delivery_created (
        created_at DESC,
        id DESC
    ),

    FULLTEXT INDEX ft_delivery_search (
        recipient_name,
        delivery_address,
        package_description
    )

) ENGINE=InnoDB;