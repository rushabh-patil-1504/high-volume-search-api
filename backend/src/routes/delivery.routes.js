import express from "express";

import deliveryController from "../controllers/delivery.controller.js";

import authenticate from "../middleware/auth.middleware.js";

import validate from "../middleware/validate.middleware.js";

import {
    searchDeliverySchema,
    deliveryIdSchema,
    updateDeliveryStatusSchema
} from "../validators/delivery.validator.js";

const router = express.Router();

// All delivery routes require authentication.
router.use(authenticate);

// Search deliveries
router.get(
    "/",
    validate(searchDeliverySchema),
    deliveryController.searchDeliveries
);

// Get delivery by ID
router.get(
    "/:id",
    validate(deliveryIdSchema),
    deliveryController.getDeliveryById
);

router.patch(
    "/:id/status",
    validate(updateDeliveryStatusSchema),
    deliveryController.updateDeliveryStatus
);
router.get(
    "/:id/history",
    validate(deliveryIdSchema),
    deliveryController.getDeliveryHistory
);
export default router;