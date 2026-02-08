import express from 'express';
import { register, login, logout, getUser, refresh, deleteResume } from '../controllers/auth.controller.js';
import { isAuthenticated } from '../middlewares/auth.middleware.js';
import { registerValidator, loginValidator } from '../middlewares/auth.validators.js';

const router = express.Router();

router.post('/register', registerValidator, register);
router.post('/login', loginValidator, login);
router.get('/logout', logout);
router.get('/me', isAuthenticated, getUser);
router.get('/refresh-token', refresh);
router.delete('/resume/:resumeId', isAuthenticated, deleteResume);

export default router;
