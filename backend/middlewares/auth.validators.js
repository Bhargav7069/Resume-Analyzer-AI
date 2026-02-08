import { body, validationResult } from 'express-validator';
import userModel from '../models/user.model.js';

/**
 * @description Middleware to handle validation errors from express-validator.
 * It checks for errors and sends a formatted response if any are found.
 */
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        // Return the first error message for a clean, simple response.
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    next(); // Proceed to the next middleware/controller if there are no errors.
};

/**
 * @description Validation rules for the user registration endpoint.
 */
export const registerValidator = [
    body('name')
        .trim()
        .notEmpty().withMessage('Name is required.')
        .isLength({ min: 3 }).withMessage('Name must be at least 3 characters long.'),

    body('email')
        .trim()
        .notEmpty().withMessage('Email is required.')
        .isEmail().withMessage('Please provide a valid email address.')
        .custom(async (email) => {
            const existingUser = await userModel.findOne({ email });
            if (existingUser) {
                return Promise.reject('An account with this email already exists.');
            }
        }),

    body('password')
        .notEmpty().withMessage('Password is required.')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long.'),

    handleValidationErrors,
];

/**
 * @description Validation rules for the user login endpoint.
 */
export const loginValidator = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required.')
        .isEmail().withMessage('Please provide a valid email address.'),

    body('password')
        .notEmpty().withMessage('Password is required.'),

    handleValidationErrors,
];
