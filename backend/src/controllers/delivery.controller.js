import deliveryService from "../services/delivery.service.js";

class DeliveryController {

    async searchDeliveries(req, res, next) {

        try {

            const result =
                await deliveryService.searchDeliveries(
                    req.validated.query
                );

            res.status(200).json({

                success: true,

                message: "Deliveries retrieved successfully",

                data: result.deliveries,

                pagination: result.pagination

            });

        } catch (error) {

            next(error);

        }
    }

    async getDeliveryById(req, res, next) {

        try {

            const { id } = req.validated.params;

            const delivery =
                await deliveryService.getDeliveryById(id);

            res.status(200).json({

                success: true,

                message: "Delivery retrieved successfully",

                data: delivery

            });

        } catch (error) {

            next(error);

        }
    }

    async updateDeliveryStatus(req, res, next) {
    try {
        const result = await deliveryService.updateDeliveryStatus({
            deliveryId: req.validated.params.id,
            newStatus: req.validated.body.status,
            changedBy: req.user.id,
            notes: req.validated.body.notes,
            ipAddress: req.ip
        });

        res.status(200).json({
            success: true,
            message: "Delivery status updated successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }
}
async getDeliveryHistory(req, res, next) {
    try {
        const { id } = req.validated.params;

        const history = await deliveryService.getDeliveryHistory(id);

        res.status(200).json({
            success: true,
            message: "Delivery history retrieved successfully",
            data: history
        });

    } catch (error) {
        next(error);
    }
}
}

export default new DeliveryController();