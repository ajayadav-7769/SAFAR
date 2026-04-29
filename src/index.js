import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import connectDB from "./config/db.js";
import authRouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js";
import postRouter from "./routes/post.routes.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";

// Load .env variables first
dotenv.config();

const port = process.env.PORT || 5000;
const app = express();

// ── Global Middlewares ──────────────────
app.use(express.json());   // parse JSON body
app.use(cors());           // allow cross-origin requests

// ── Routes ─────────────────────────────
app.use("/api/auth", authRouter);  // signup, login
app.use("/api/user", userRouter);  // profile, update
app.use("/api/post", postRouter);

// ── Error Middleware (always last!) ────
app.use(errorMiddleware);

// ── Start Server ────────────────────────
const startServer = async () => {
    try {
        // Step 1: Connect to MongoDB first
        await connectDB();

        // Step 2: Then start server
        app.listen(port, () => {
            console.log(`✅ Server is running on port ${port}`);
        });

    } catch (error) {
        console.error("❌ Failed to start server:", error.message);
        process.exit(1);
    }
};

startServer();