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

// PUT /api/user/follow/:id
const toggleFollow = async (req, res, next) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = req.params.id;

        // 1. Prevent users from following themselves
        if (currentUserId === targetUserId) {
            const error = new Error("You cannot follow yourself!");
            error.statusCode = 400;
            return next(error);
        }

        const currentUser = await User.findById(currentUserId);
        const targetUser = await User.findById(targetUserId);

        if (!currentUser || !targetUser) {
            const error = new Error("User not found!");
            error.statusCode = 404;
            return next(error);
        }

        // 2. Check if already following
        const isFollowing = currentUser.following.includes(targetUserId);

        if (isFollowing) {
            // UNFOLLOW: Remove IDs from both arrays
            currentUser.following.pull(targetUserId);
            targetUser.followers.pull(currentUserId);
        } else {
            // FOLLOW: Add IDs to both arrays
            currentUser.following.push(targetUserId);
            targetUser.followers.push(currentUserId);
        }

        // 3. Save both users to the database
        await currentUser.save();
        await targetUser.save();

        return res.status(200).json({
            statusCode: 200,
            success: true,
            message: isFollowing ? "User unfollowed successfully!" : "User followed successfully!",
            data: {
                followingCount: currentUser.following.length,
                followersCount: targetUser.followers.length
            }
        });

    } catch (error) {
        next(error);
    }
};

export { getUserProfile, updateUserProfile, toggleFollow };