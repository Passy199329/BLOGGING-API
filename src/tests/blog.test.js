const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../app");
const User = require("../models/user.model");
const Blog = require("../models/blog.model");

require("dotenv").config();

const MONGO_TEST_URI = process.env.MONGO_TEST_URI || "mongodb://127.0.0.1:27017/blog_test";

let token; // JWT token for authenticated requests
let blogId; // ID of blog created during test

beforeAll(async () => {
  await mongoose.connect(MONGO_TEST_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });

  // Create a test user and get token
  const res = await request(app).post("/api/auth/register").send({
    first_name: "Test",
    last_name: "User",
    email: "testuser@example.com",
    password: "12345678"
  });

  token = res.body.token;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

beforeEach(async () => {
  await Blog.deleteMany({});
});

describe("Blog API", () => {

  test("POST /api/blogs - create blog (draft)", async () => {
    const res = await request(app)
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "My First Blog",
        description: "Test description",
        body: "This is the body of the first blog",
        tags: ["test", "blog"]
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.blog.title).toBe("My First Blog");
    expect(res.body.blog.state).toBe("draft");

    blogId = res.body.blog._id;
  });

  test("PATCH /api/blogs/:id/publish - publish blog", async () => {
    // Create blog first
    const blog = await Blog.create({
      title: "Draft Blog",
      description: "Desc",
      body: "Body",
      author: mongoose.Types.ObjectId(),
      state: "draft"
    });

    const res = await request(app)
      .patch(`/api/blogs/${blog._id}/publish`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.blog.state).toBe("published");
  });

  test("PUT /api/blogs/:id - update blog", async () => {
    const blog = await Blog.create({
      title: "Old Title",
      description: "Desc",
      body: "Body",
      author: mongoose.Types.ObjectId(),
      state: "draft"
    });

    const res = await request(app)
      .put(`/api/blogs/${blog._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Updated Title" });

    expect(res.statusCode).toBe(200);
    expect(res.body.blog.title).toBe("Updated Title");
  });

  test("DELETE /api/blogs/:id - delete blog", async () => {
    const blog = await Blog.create({
      title: "Blog To Delete",
      description: "Desc",
      body: "Body",
      author: mongoose.Types.ObjectId(),
      state: "draft"
    });

    const res = await request(app)
      .delete(`/api/blogs/${blog._id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Blog deleted successfully");
  });

  test("GET /api/blogs - get published blogs", async () => {
    // Create a published blog
    await Blog.create({
      title: "Published Blog",
      description: "Desc",
      body: "Body",
      author: mongoose.Types.ObjectId(),
      state: "published"
    });

    const res = await request(app).get("/api/blogs");

    expect(res.statusCode).toBe(200);
    expect(res.body.blogs.length).toBeGreaterThan(0);
    expect(res.body.blogs[0].state).toBe("published");
  });

  test("GET /api/blogs/:id - get single published blog and increment read_count", async () => {
    const blog = await Blog.create({
      title: "Read Blog",
      description: "Desc",
      body: "Body",
      author: mongoose.Types.ObjectId(),
      state: "published",
      read_count: 0
    });

    const res = await request(app).get(`/api/blogs/${blog._id}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.read_count).toBe(1);
  });

});
