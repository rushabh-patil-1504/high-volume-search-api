import deliveryRepository from "../repositories/delivery.repository.js";
import AppError from "../utils/AppError.js";

class DeliveryService {

    async searchDeliveries(filters) {

        const {
            page,
            limit
        } = filters;

        const offset = (page - 1) * limit;

        const result =
            await deliveryRepository.searchDeliveries({
                ...filters,
                offset
            });

        const totalPages = Math.ceil(
            result.total / limit
        );

        return {
            deliveries: result.deliveries,

            pagination: {
                page,
                limit,
                totalRecords: result.total,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1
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
}

export default new DeliveryService();