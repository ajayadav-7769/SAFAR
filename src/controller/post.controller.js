import Post from "../models/post.model.js";
import { v2 as cloudinary } from "cloudinary";

// Create Post (with image upload to Cloudinary)
const createPost = async (req, res, next) => {
  try {
    const { caption } = req.body;
    const image = req.file; // multer gives us uploaded file
    const authorId = req.user.id; // from JWT token (authMiddleware)

    // Validate: image is required
    if (!image) {
      return res.status(400).json({
        success: false,
        message: "Image is required!",
      });
    }

    // Upload image to Cloudinary
    const uploadResponse = await cloudinary.uploader.upload(image.path);

    // Create post in database
    const post = await Post.create({
      image: uploadResponse.secure_url, // Cloudinary URL
      caption: caption || "",
      author: authorId,
    });

    return res.status(201).json({
      success: true,
      message: "Post created successfully!",
      post,
    });
  } catch (error) {
    next(error);
  }
};

// Get All Posts (for Feed)
const getAllPosts = async (req, res, next) => {
  try {
    const posts = await Post.find()
      .populate("author", "userName name avatar") // get author details
      .sort({ createdAt: -1 }); // newest first

    return res.status(200).json({
      success: true,
      posts,
    });
  } catch (error) {
    next(error);
  }
};

// Get Single Post by ID
const getPostById = async (req, res, next) => {
  try {
    const postId = req.params.id;

    const post = await Post.findById(postId)
      .populate("author", "userName name avatar")
      .populate("comments.user", "userName avatar"); // populate comment authors too

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found!",
      });
    }

    return res.status(200).json({
      success: true,
      post,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Post (only author can delete)
const deletePost = async (req, res, next) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id; // from JWT

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found!",
      });
    }

    // Check if user is the author
    if (post.author.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own posts!",
      });
    }

    await Post.findByIdAndDelete(postId);

    return res.status(200).json({
      success: true,
      message: "Post deleted successfully!",
    });
  } catch (error) {
    next(error);
  }
};

// Toggle Like / Unlike Post
const toggleLike = async (req, res, next) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id; // from JWT

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found!",
      });
    }

    // Check if user already liked the post
    const isLiked = post.likes.includes(userId);

    if (isLiked) {
      // UNLIKE: Remove user ID
      post.likes.pull(userId);
    } else {
      // LIKE: Add user ID
      post.likes.push(userId);
    }

    await post.save();

    return res.status(200).json({
      success: true,
      message: isLiked ? "Post unliked!" : "Post liked!",
      likesCount: post.likes.length,
    });
  } catch (error) {
    next(error);
  }
};

// Add a Comment
const addComment = async (req, res, next) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id; // from JWT
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        message: "Comment text is required!",
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found!",
      });
    }

    // Create the comment object
    const newComment = {
      user: userId,
      text: text,
    };

    // Push it to the post's comments array
    post.comments.push(newComment);
    await post.save();

    // Populate the user info for the newly added comment so the frontend can display the avatar immediately
    await post.populate("comments.user", "userName avatar");

    return res.status(201).json({
      success: true,
      message: "Comment added successfully!",
      comments: post.comments,
    });
  } catch (error) {
    next(error);
  }
};

export { createPost, getAllPosts, getPostById, deletePost, toggleLike, addComment };