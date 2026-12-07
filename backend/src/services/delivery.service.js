import deliveryRepository from "../repositories/delivery.repository.js";
import AppError from "../utils/AppError.js";

class DeliveryService {

   async searchDeliveries(filters) {

    let cursorData = null;

    if (filters.cursor) {
        try {
            const decoded = Buffer
                .from(filters.cursor, "base64url")
                .toString("utf8");

            cursorData = JSON.parse(decoded);

            if (
                cursorData.sortBy !== filters.sortBy ||
                cursorData.sortOrder !== filters.sortOrder ||
                !["created_at", "tracking_number"].includes(cursorData.sortBy) ||
                !Number.isInteger(cursorData.id) ||
                cursorData.id <= 0 ||
                typeof cursorData.value !== "string"
            ) {
                throw new Error("Invalid cursor");
            }

        } catch {
            throw new AppError(
                "Invalid or incompatible pagination cursor",
                400,
                "INVALID_CURSOR"
            );
        }
    }

    const result = await deliveryRepository.searchDeliveries({
        ...filters,
        cursorData
    });

    let nextCursor = null;

    if (result.hasNextPage && result.deliveries.length > 0) {

        const lastDelivery =
            result.deliveries[result.deliveries.length - 1];

        const cursorPayload = {
            sortBy: filters.sortBy,
            sortOrder: filters.sortOrder,
            value: filters.sortBy === "created_at"
                ? new Date(lastDelivery.created_at).toISOString().slice(0, 19).replace("T", " ")
                : lastDelivery.tracking_number,
            id: lastDelivery.id
        };

        nextCursor = Buffer
            .from(JSON.stringify(cursorPayload))
            .toString("base64url");
    }

    return {
        deliveries: result.deliveries,
        pagination: {
            limit: filters.limit,
            hasNextPage: result.hasNextPage,
            nextCursor
        }
    };
}
    async getDeliveryById(deliveryId) {

        const delivery =
            await deliveryRepository.findDeliveryById(
                deliveryId
            );

        if (!delivery) {
            throw new AppError(
                "Delivery record not found",
                404,
                "DELIVERY_NOT_FOUND"
            );
        }

        return delivery;
    }

    async updateDeliveryStatus({
    deliveryId,
    newStatus,
    changedBy,
    notes,
    ipAddress
}) {
    if (!changedBy) {
        throw new AppError(
            "Authenticated user information is missing",
            401,
            "UNAUTHORIZED"
        );
    }

    return await deliveryRepository.updateDeliveryStatus({
        deliveryId,
        newStatus,
        changedBy,
        notes,
        ipAddress
    });
}

    async getDeliveryHistory(deliveryId) {
    const delivery = await deliveryRepository.findDeliveryById(deliveryId);

    if (!delivery) {
        throw new AppError(
            "Delivery record not found",
            404,
            "DELIVERY_NOT_FOUND"
        );
    }

    return await deliveryRepository.getDeliveryHistory(deliveryId);
}
}

export default new DeliveryService();