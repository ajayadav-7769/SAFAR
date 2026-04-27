import User from "../models/user.model.js";

// GET /api/user/profile
const getUserProfile = async (req, res, next) => {
    try {
        // req.user comes from authMiddleware (decoded token)
        const userId = req.user.id;

        // Find user by ID but hide password field
        const user = await User.findById(userId).select('-password');

        if (!user) {
            const error = new Error("User not found!");
            error.statusCode = 404;
            return next(error);
        }

        return res.status(200).json({
            statusCode: 200,
            success: true,
            message: "Profile fetched successfully!",
            data: user
        });

    } catch (error) {
        next(error);
    }
};

// PUT /api/user/profile
const updateUserProfile = async (req, res, next) => {
    try {
        // Get logged in user id from token
        const userId = req.user.id;

        // Get fields user wants to update
        const { name, userName, phone, bio, avatar } = req.body;

        // Find and update user in DB
        // new:true → returns updated user, not old one
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { name, userName, phone, bio, avatar },
            { new: true }
        ).select('-password');

        if (!updatedUser) {
            const error = new Error("User not found!");
            error.statusCode = 404;
            return next(error);
        }

        return res.status(200).json({
            statusCode: 200,
            success: true,
            message: "Profile updated successfully!",
            data: updatedUser
        });

    } catch (error) {
        next(error);
    }
};

export { getUserProfile, updateUserProfile };