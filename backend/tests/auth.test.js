import request from "supertest";
import app from "../src/app.js";

describe("Authentication API", () => {

    test("should reject login with invalid credentials", async () => {

        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: "wronguser@example.com",
                password: "WrongPassword123"
            });

        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);

    });

    test("should reject profile request without token", async () => {

        const response = await request(app)
            .get("/api/v1/auth/me");

        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);

    });

});