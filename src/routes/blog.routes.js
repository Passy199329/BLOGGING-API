const express = require("express");
const router = express.Router();

const blogController = require("../controllers/blog.controller");
const authMiddleware = require("../middlewares/auth.middleware");


// ===============================
// PUBLIC ROUTES
// ===============================

// Get all published blogs
// GET /api/blogs
router.get("/", blogController.getPublishedBlogs);

// Get single published blog (increments read count)
// GET /api/blogs/:id
router.get("/:id", blogController.getSingleBlog);



// ===============================
// PROTECTED ROUTES (Login required)
// ===============================

// Create blog (draft)
// POST /api/blogs
router.post("/", authMiddleware, blogController.createBlog);

// Get logged-in user's blogs
// GET /api/blogs/user/me
router.get("/user/me", authMiddleware, blogController.getUserBlogs);

// Update blog (only owner)
// PUT /api/blogs/:id
router.put("/:id", authMiddleware, blogController.updateBlog);

// Delete blog (only owner)
// DELETE /api/blogs/:id
router.delete("/:id", authMiddleware, blogController.deleteBlog);

// Publish blog
// PATCH /api/blogs/:id/publish
router.patch("/:id/publish", authMiddleware, blogController.publishBlog);



module.exports = router;
