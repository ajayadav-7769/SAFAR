import express from "express";
import { createPost, getAllPosts, getPostById, deletePost } from "../controller/post.controller.js";
import { authMiddleware } from "../middlewares/auth.middlewares.js";
import { upload } from "../config/cloudinary.js";

const router = express.Router();

// All routes are protected (need login)

// Create post - needs auth + image upload
router.post("/create", authMiddleware, upload.single("image"), createPost);

// Get all posts (feed)
router.get("/all", authMiddleware, getAllPosts);

// Get single post by ID
router.get("/:id", authMiddleware, getPostById);

// Delete post (only author can delete)
router.delete("/:id", authMiddleware, deletePost);

export default router;