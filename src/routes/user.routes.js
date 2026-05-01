import express from "express";
import { authMiddleware } from "../middlewares/auth.middlewares.js";
import { getUserProfile, updateUserProfile, toggleFollow } from "../controller/user.controller.js";
const router = express.Router();

// GET /api/user/profile  → protected route (needs token)
router.get("/profile", authMiddleware, getUserProfile);

// PUT /api/user/profile  → protected route (needs token)
router.put("/profile", authMiddleware, updateUserProfile);

router.put("/follow/:id", authMiddleware, toggleFollow);

export default router;