import request from "supertest";
import app from "../src/app.js";

describe("Delivery API", () => {

    test("should reject delivery search without authentication", async () => {

        const response = await request(app)
            .get("/api/v1/deliveries");

        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);

    });

    test("should reject delivery history without authentication", async () => {

        const response = await request(app)
            .get("/api/v1/deliveries/100/history");

        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);

    });

    test("should reject delivery status update without authentication", async () => {

        const response = await request(app)
            .patch("/api/v1/deliveries/100/status")
            .send({
                status: "assigned"
            });

        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);

    });

});