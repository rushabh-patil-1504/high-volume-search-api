import { z } from "zod";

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

export const searchDeliverySchema = z.object({
    query: z.object({
        search: z.string().trim().min(1).max(100).optional(),
        city: z.string().trim().min(2).max(100).optional(),
        status: z.enum(statuses).optional(),
        priority: z.enum(priorities).optional(),
        partnerId: z.coerce.number().int().positive().optional(),

        startDate: z.string()
            .regex(/^\d{4}-\d{2}-\d{2}$/)
            .optional(),

        endDate: z.string()
            .regex(/^\d{4}-\d{2}-\d{2}$/)
            .optional(),

        sortBy: z.enum(["created_at", "tracking_number"])
            .default("created_at"),

        sortOrder: z.enum(["asc", "desc"])
            .default("desc"),

        limit: z.coerce.number()
            .int()
            .min(1)
            .max(100)
            .default(20),

        cursor: z.string().optional()
    }).strict().superRefine((data, ctx) => {

        const isValidDate = value => {
            if (!value) return true;

            const date = new Date(`${value}T00:00:00Z`);

            return !Number.isNaN(date.getTime()) &&
                date.toISOString().slice(0, 10) === value;
        };

        if (!isValidDate(data.startDate)) {
            ctx.addIssue({
                code: "custom",
                path: ["startDate"],
                message: "Invalid start date"
            });
        }

        if (!isValidDate(data.endDate)) {
            ctx.addIssue({
                code: "custom",
                path: ["endDate"],
                message: "Invalid end date"
            });
        }

        if (
            data.startDate &&
            data.endDate &&
            data.startDate > data.endDate
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["endDate"],
                message: "End date must be after or equal to start date"
            });
        }
    })
});

export const deliveryIdSchema = z.object({

    params: z.object({

        id: z.coerce.number()
            .int()
            .positive()

    })

});

export const updateDeliveryStatusSchema = z.object({
    params: z.object({
        id: z.coerce.number().int().positive()
    }),

    body: z.object({
        status: z.enum([
            "pending",
            "assigned",
            "picked_up",
            "in_transit",
            "out_for_delivery",
            "delivered",
            "failed",
            "cancelled"
        ]),

        notes: z.string().trim().max(500).optional()
    }).strict()
});