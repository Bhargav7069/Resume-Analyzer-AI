const express = require('express');
const { register, login, refresh, getUser, logout, deleteResume } = require('../controllers/auth.controller');
const { isAuthenticated } = require('../middlewares/auth.middleware');
const { registerValidator, loginValidator } = require('../middlewares/auth.validators');
const userRouter = express.Router();

userRouter.post("/auth/register", registerValidator, register);

userRouter.post("/auth/login", loginValidator, login);

userRouter.get("/auth/refresh", refresh);

userRouter.get("/auth/me", isAuthenticated, getUser);

userRouter.get("/auth/logout", isAuthenticated, logout);

userRouter.delete('/resumes/:resumeId', isAuthenticated, deleteResume);

module.exports = userRouter;
