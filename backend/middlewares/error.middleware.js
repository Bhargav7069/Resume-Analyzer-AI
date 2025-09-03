// src/middlewares/error.middleware.js

const ErrorHandler = require('../utils/errorHandler');

// Global error handling middleware
const errorMiddleware = (err, req, res, next) => {
    // Set default error status and message
    err.statusCode = err.statusCode || 500;
    err.message = err.message || "Internal Server Error";

    // --- Handle Specific Mongoose Errors ---

    // 1. Mongoose Bad ObjectId
    if (err.name === "CastError") {
        const message = `Resource not found. Invalid: ${err.path}`;
        err = new ErrorHandler(message, 400);
    }

    // 2. Mongoose Duplicate Key Error
    if (err.code === 11000) {
        const message = `Duplicate ${Object.keys(err.keyValue)} entered. This value already exists.`;
        err = new ErrorHandler(message, 400);
    }

    // 3. Mongoose Validation Error
    if (err.name === "ValidationError") {
        const message = Object.values(err.errors).map(val => val.message).join(', ');
        err = new ErrorHandler(message, 400);
    }

    // 4. JWT Errors
    if (err.name === "JsonWebTokenError") {
        const message = "JSON Web Token is invalid. Please try again.";
        err = new ErrorHandler(message, 401);
    }

    if (err.name === "TokenExpiredError") {
        const message = "JSON Web Token has expired. Please log in again.";
        err = new ErrorHandler(message, 401);
    }

    // --- Send JSON Response ---
    res.status(err.statusCode).json({
        success: false,
        message: err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
};

module.exports = errorMiddleware;
