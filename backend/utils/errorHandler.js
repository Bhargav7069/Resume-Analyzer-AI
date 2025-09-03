// src/utils/errorHandler.js

/**
 * @description A custom Error class for handling operational errors in a structured way.
 * It extends the built-in Error class to include a statusCode property.
 */
class ErrorHandler extends Error {
    /**
     * @param {string} message - The error message.
     * @param {number} statusCode - The HTTP status code.
     */
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;

        // Captures the stack trace, excluding the constructor call from it.
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = ErrorHandler;
