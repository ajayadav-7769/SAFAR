const errorMiddleware = (err, req, res, next) => {

    // Step 1: Get status code
    // If error has a status → use it, else use 500 (server error)
    const statusCode = err.statusCode || 500;

    // Step 2: Get error message
    // If error has a message → use it, else use default
    const message = err.message || "Something went wrong!";

    // Step 3: Send clean JSON response
    return res.status(statusCode).json({
        status: statusCode,
        success: false,
        message: message,
    });
};

export { errorMiddleware };