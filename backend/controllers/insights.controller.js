import User from "../models/user.model.js";
import { analyzeResumeFull } from "../utils/geminiHelper.js";
import ErrorHandler from "../utils/errorHandler.js";
import catchAsync from "../utils/catchAsync.js";
import redisClient from "../config/redis.js";


/**
 * Regenerate insights for the latest resume in the database
 */
export const generateResumeInsightsFromDb = catchAsync(async (req, res, next) => {
    const user = await User.findById(req.user._id);

    if (!user) {
        return next(new ErrorHandler("User not found.", 404));
    }

    const latestResume = user.resumes[user.resumes.length - 1];

    if (!latestResume) {
        return next(new ErrorHandler("No resume found. Please upload a resume first.", 400));
    }

    // Contextual summary for Gemini
    const resumeData = `
    Summary: ${latestResume.summary}
    Skills: ${latestResume.skills}
    Experience: ${latestResume.experience}
    Education: ${latestResume.education}
    Projects: ${latestResume.projects}
    `;

    const result = await analyzeResumeFull(resumeData, latestResume.jobDescription);

    if (!result || !result.analysis) {
        return next(new ErrorHandler("AI failed to regenerate insights. Please try again.", 503));
    }

    // Only update analysis fields
    Object.assign(latestResume, result.analysis);

    await user.save();

    // Invalidate cache
    await redisClient.del(`user:${user._id}`);


    res.status(200).json({
        success: true,
        message: "Insights updated successfully",
        data: latestResume,
    });
});
