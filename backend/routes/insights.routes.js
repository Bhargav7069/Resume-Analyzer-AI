import express from "express";
const router = express.Router();
import { generateResumeInsightsFromDb } from "../controllers/insights.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

// Route to generate insights from the last added resume
router.get("/generate-insights", isAuthenticated, generateResumeInsightsFromDb);

export default router;