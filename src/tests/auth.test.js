const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../app");
const User = require("../models/user.model");

require("dotenv").config();

// Use a separate test database
const MONGO_TEST_URI = process.env.MONGO_TEST_URI || "mongodb://127.0.0.1:27017/blog_test";

beforeAll(async () => {
  await mongoose.connect(MONGO_TEST_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

beforeEach(async () => {
  await User.deleteMany({});
});

describe("Auth API", () => {

  test("POST /api/auth/register - success", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({
        first_name: "Paschal",
        last_name: "Okoronkwo",
        email: "paschalnnamdi54@gmail.com",
        password: "paschal1993"
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user.email).toBe("paschalnnamdi54@gmail.com");
  });

  test("POST /api/auth/register - fail (duplicate email)", async () => {
    await User.create({
      first_name: "Paschal",
      last_name: "Okoronkwo",
      email: "paschalnnamdi54@gmail.com",
      password: "paschal1993"
    });

    const res = await request(app)
      .post("/api/auth/register")
      .send({
        first_name: "John",
        last_name: "Doe",
        email: "test@example.com",
        password: "password"
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Email already in use");
  });

  test("POST /api/auth/login - success", async () => {
    const user = await User.create({
      first_name: "Paschal",
      last_name: "Okoronkwo",
      email: "login@example.com",
      password: "12345678"
    });

    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "login@example.com",
        password: "12345678"
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user.email).toBe("login@example.com");
  });

  test("POST /api/auth/login - fail (wrong password)", async () => {
    const user = await User.create({
      first_name: "Paschal",
      last_name: "Okoronkwo",
      email: "wrongpass@example.com",
      password: "12345678"
    });

    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "wrongpass@example.com",
        password: "wrongpassword"
      });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe("Invalid credentials");
  });

  test("POST /api/auth/login - fail (nonexistent user)", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "paschalnnamdi54@gmail.com",
        password: "paschal1993"
      });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe("Invalid credentials");
  });

});
