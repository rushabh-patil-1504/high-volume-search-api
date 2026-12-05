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
}

export default new DeliveryController();