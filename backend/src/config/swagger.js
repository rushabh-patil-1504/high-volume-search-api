const swaggerDocument = {
    openapi: "3.0.0",

    info: {
        title: "LogisticsHigh Search API",
        version: "1.0.0",
        description: `
            REST API for a last-mile delivery company.

            Features:
            - JWT authentication
            - Delivery search
            - Full-text search
            - Filtering and sorting
            - Cursor pagination
            - Delivery status updates
            - Audit logging
            - Delivery history
        `
    },

    servers: [
        {
            url: "http://localhost:5000",
            description: "Local development server"
        }
    ],

    components: {
        securitySchemes: {
            BearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT"
            }
        },

        schemas: {
            LoginRequest: {
                type: "object",
                required: ["email", "password"],
                properties: {
                    email: {
                        type: "string",
                        example: "employee1@logisticshigh.test"
                    },
                    password: {
                        type: "string",
                        example: "Demo@12345"
                    }
                }
            },

            StatusUpdateRequest: {
                type: "object",
                required: ["status"],
                properties: {
                    status: {
                        type: "string",
                        enum: [
                            "pending",
                            "assigned",
                            "picked_up",
                            "in_transit",
                            "out_for_delivery",
                            "delivered",
                            "failed",
                            "cancelled"
                        ]
                    },
                    notes: {
                        type: "string",
                        example: "Delivery assigned to partner"
                    }
                }
            }
        }
    },

    paths: {
        "/api/v1/health": {
            get: {
                tags: ["Health"],
                summary: "Check API health",
                responses: {
                    "200": {
                        description: "API is running"
                    }
                }
            }
        },

        "/api/v1/auth/login": {
            post: {
                tags: ["Authentication"],
                summary: "Login and receive JWT token",

                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/LoginRequest"
                            }
                        }
                    }
                },

                responses: {
                    "200": {
                        description: "Login successful"
                    },
                    "401": {
                        description: "Invalid credentials"
                    },
                    "400": {
                        description: "Validation error"
                    }
                }
            }
        },

        "/api/v1/auth/me": {
            get: {
                tags: ["Authentication"],
                summary: "Get authenticated user profile",
                security: [{ BearerAuth: [] }],

                responses: {
                    "200": {
                        description: "User profile retrieved"
                    },
                    "401": {
                        description: "Unauthorized"
                    }
                }
            }
        },

        "/api/v1/deliveries": {
            get: {
                tags: ["Deliveries"],
                summary: "Search deliveries",
                security: [{ BearerAuth: [] }],

                parameters: [
                    {
                        name: "search",
                        in: "query",
                        schema: { type: "string" }
                    },
                    {
                        name: "city",
                        in: "query",
                        schema: { type: "string" }
                    },
                    {
                        name: "status",
                        in: "query",
                        schema: {
                            type: "string",
                            enum: [
                                "pending",
                                "assigned",
                                "picked_up",
                                "in_transit",
                                "out_for_delivery",
                                "delivered",
                                "failed",
                                "cancelled"
                            ]
                        }
                    },
                    {
                        name: "priority",
                        in: "query",
                        schema: {
                            type: "string",
                            enum: ["low", "normal", "high", "urgent"]
                        }
                    },
                    {
                        name: "partnerId",
                        in: "query",
                        schema: { type: "integer" }
                    },
                    {
                        name: "startDate",
                        in: "query",
                        schema: { type: "string", format: "date" }
                    },
                    {
                        name: "endDate",
                        in: "query",
                        schema: { type: "string", format: "date" }
                    },
                    {
                        name: "sortBy",
                        in: "query",
                        schema: {
                            type: "string",
                            enum: ["created_at", "tracking_number"],
                            default: "created_at"
                        }
                    },
                    {
                        name: "sortOrder",
                        in: "query",
                        schema: {
                            type: "string",
                            enum: ["asc", "desc"],
                            default: "desc"
                        }
                    },
                    {
                        name: "limit",
                        in: "query",
                        schema: {
                            type: "integer",
                            default: 20,
                            maximum: 100
                        }
                    },
                    {
                        name: "cursor",
                        in: "query",
                        schema: { type: "string" }
                    }
                ],

                responses: {
                    "200": {
                        description: "Deliveries retrieved successfully"
                    },
                    "400": {
                        description: "Invalid search parameters"
                    },
                    "401": {
                        description: "Unauthorized"
                    }
                }
            }
        },

        "/api/v1/deliveries/{id}": {
            get: {
                tags: ["Deliveries"],
                summary: "Get delivery by ID",
                security: [{ BearerAuth: [] }],

                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "integer" }
                    }
                ],

                responses: {
                    "200": {
                        description: "Delivery retrieved successfully"
                    },
                    "404": {
                        description: "Delivery not found"
                    }
                }
            }
        },

        "/api/v1/deliveries/{id}/status": {
            patch: {
                tags: ["Deliveries"],
                summary: "Update delivery status",
                security: [{ BearerAuth: [] }],

                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "integer" }
                    }
                ],

                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/StatusUpdateRequest"
                            }
                        }
                    }
                },

                responses: {
                    "200": {
                        description: "Delivery status updated"
                    },
                    "400": {
                        description: "Invalid status transition"
                    },
                    "401": {
                        description: "Unauthorized"
                    },
                    "404": {
                        description: "Delivery not found"
                    }
                }
            }
        },

        "/api/v1/deliveries/{id}/history": {
            get: {
                tags: ["Deliveries"],
                summary: "Get delivery status history",
                security: [{ BearerAuth: [] }],

                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "integer" }
                    }
                ],

                responses: {
                    "200": {
                        description: "Delivery history retrieved"
                    },
                    "404": {
                        description: "Delivery not found"
                    }
                }
            }
        }
    }
};

export default swaggerDocument;