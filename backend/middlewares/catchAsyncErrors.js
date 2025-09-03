// src/middlewares/catchAsyncErrors.js

/**
 * @description A higher-order function that wraps async route handlers.
 * It catches any errors that occur in an async function and passes them
 * to Express's next() function, which then forwards them to your global
 * error handling middleware. This avoids the need for repetitive try-catch blocks.
 *
 * @param {Function} theFunc - The asynchronous controller function to wrap.
 * @returns {Function} - An Express middleware function.
 */
export const catchAsyncErrors = (theFunc) => (req, res, next) => {
    Promise.resolve(theFunc(req, res, next)).catch(next);
};