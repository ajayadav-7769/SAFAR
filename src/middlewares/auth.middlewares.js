import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
    try {
        // Step 1: Get token from header
        const token = req['headers']['authorization']?.split(' ')[1];

        // Step 2: Check if token exists
        if (!token) {
            return res.status(401).json({
                status: 401,
                message: "Token is required!"
            });
        }

        // Step 3: Verify token is real and not expired
        const tokenData = jwt.verify(token, process.env.JWTSECRETKEY);

        // Step 4: Attach user info to request
        req.user = tokenData;

        // Step 5: Move to next handler
        next();

    } catch (error) {
        // Token is invalid or expired
        return res.status(401).json({
            status: 401,
            message: "Invalid or expired token!"
        });
    }
};

export { authMiddleware };