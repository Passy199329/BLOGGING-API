const Blog = require("../models/blog.model");
const readingTime = require("../utils/readingTime");


// =====================================
// CREATE BLOG (Draft by default)
// =====================================
exports.createBlog = async (req, res, next) => {
  try {
    const { title, description, body, tags } = req.body;

    const blog = await Blog.create({
      title,
      description,
      body,
      tags,
      author: req.user.id,
      reading_time: readingTime(body),
      state: "draft" // default
    });

    res.status(201).json({
      message: "Blog created successfully (draft)",
      blog
    });

  } catch (error) {
    next(error); // send to error middleware
  }
};


// =====================================
// GET ALL PUBLISHED BLOGS (Public)
// With pagination, search, filter, ordering
// =====================================
exports.getPublishedBlogs = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const query = { state: "published" };

    // Search by title or tags
    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: "i" } },
        { tags: { $regex: req.query.search, $options: "i" } }
      ];
    }

    // Filter by author
    if (req.query.author) {
      query.author = req.query.author;
    }

    // Sorting (read_count, reading_time, createdAt)
    const sortBy = req.query.orderBy || "createdAt";

    const blogs = await Blog.find(query)
      .populate("author", "first_name last_name email")
      .sort({ [sortBy]: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      page,
      count: blogs.length,
      blogs
    });

  } catch (error) {
    next(error);
  }
};


// =====================================
// GET SINGLE PUBLISHED BLOG
// Increment read_count
// =====================================
exports.getSingleBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findOne({
      _id: req.params.id,
      state: "published"
    }).populate("author", "first_name last_name email");

    if (!blog) {
      const error = new Error("Blog not found");
      error.statusCode = 404;
      return next(error);
    }

    // Increment read_count
    blog.read_count += 1;
    await blog.save();

    res.json(blog);

  } catch (error) {
    next(error);
  }
};


// =====================================
// GET LOGGED-IN USER BLOGS
// =====================================
exports.getUserBlogs = async (req, res, next) => {
  try {
    const blogs = await Blog.find({ author: req.user.id });
    res.json(blogs);
  } catch (error) {
    next(error);
  }
};


// =====================================
// UPDATE BLOG (Owner only)
// =====================================
exports.updateBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findOne({ _id: req.params.id, author: req.user.id });

    if (!blog) {
      const error = new Error("Blog not found");
      error.statusCode = 404;
      return next(error);
    }

    const { title, description, body, tags } = req.body;

    if (title) blog.title = title;
    if (description) blog.description = description;
    if (body) {
      blog.body = body;
      blog.reading_time = readingTime(body);
    }
    if (tags) blog.tags = tags;

    await blog.save();

    res.json({
      message: "Blog updated successfully",
      blog
    });

  } catch (error) {
    next(error);
  }
};


// =====================================
// DELETE BLOG (Owner only)
// =====================================
exports.deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findOneAndDelete({ _id: req.params.id, author: req.user.id });

    if (!blog) {
      const error = new Error("Blog not found");
      error.statusCode = 404;
      return next(error);
    }

    res.json({ message: "Blog deleted successfully" });

  } catch (error) {
    next(error);
  }
};


// =====================================
// PUBLISH BLOG (Owner only)
// =====================================
exports.publishBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findOne({ _id: req.params.id, author: req.user.id });

    if (!blog) {
      const error = new Error("Blog not found");
      error.statusCode = 404;
      return next(error);
    }

    blog.state = "published";
    await blog.save();

    res.json({
      message: "Blog published successfully",
      blog
    });

  } catch (error) {
    next(error);
  }
};
