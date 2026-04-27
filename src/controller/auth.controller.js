import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

// ───────────────────────────────────
// SIGNUP
// ───────────────────────────────────
const signup = async (req, res, next) => {
    try {
        // Step 1: Get data from request body
        const { userName, name, email, phone, password } = req.body;

        // Step 2: Check all required fields
        if (!userName || !email || !password) {
            const error = new Error("userName, email and password are required!");
            error.statusCode = 400;
            return next(error);
        }

        // Step 3: Check if email already registered
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            const error = new Error("Email already registered!");
            error.statusCode = 409;
            return next(error);
        }

        // Step 4: Hash the password (never save plain password!)
        // 10 = salt rounds (how strong the hash is)
        const hashedPassword = await bcrypt.hash(password, 10);

        // Step 5: Create new user in DB
        const newUser = await User.create({
            userName,
            name,
            email,
            phone,
            password: hashedPassword, // save hashed password
        });

        // Step 6: Send success response
        return res.status(201).json({
            statusCode: 201,
            success: true,
            message: "User registered successfully!",
            data: {
                id: newUser._id,
                userName: newUser.userName,
                email: newUser.email,
            }
        });

    } catch (error) {
        next(error); // goes to errorMiddleware
    }
};

// ───────────────────────────────────
// LOGIN
// ───────────────────────────────────
const login = async (req, res, next) => {
    try {
        // Step 1: Get email and password from body
        const { email, password } = req.body;

        // Step 2: Check required fields
        if (!email || !password) {
            const error = new Error("Email and password are required!");
            error.statusCode = 400;
            return next(error);
        }

        // Step 3: Find user by email in DB
        const user = await User.findOne({ email });
        if (!user) {
            const error = new Error("Invalid email or password!");
            error.statusCode = 401;
            return next(error);
        }

        // Step 4: Compare password with hashed password in DB
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            const error = new Error("Invalid email or password!");
            error.statusCode = 401;
            return next(error);
        }

        // Step 5: Create JWT token
        const token = jwt.sign(
            { id: user._id, email: user.email },  // data inside token
            process.env.JWTSECRETKEY,              // secret key
            { expiresIn: "7d" }                    // expires in 7 days
        );

        // Step 6: Send token to user
        return res.status(200).json({
            statusCode: 200,
            success: true,
            message: "Login successful!",
            token: token,
            data: {
                id: user._id,
                userName: user.userName,
                email: user.email,
            }
        });

    } catch (error) {
        next(error);
    }
};

export { signup, login };