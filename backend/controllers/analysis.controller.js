import fs from "fs";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";
import User from "../models/user.model.js";
import { analyzeResumeFull } from "../utils/geminiHelper.js";
import ErrorHandler from "../utils/errorHandler.js";
import catchAsync from "../utils/catchAsync.js";
import { v2 as cloudinary } from "cloudinary";
import config from "../config/config.js";
import redisClient from "../config/redis.js";


// Cloudinary config
cloudinary.config({
  cloud_name: config.CLOUDINARY.CLOUD_NAME,
  api_key: config.CLOUDINARY.API_KEY,
  api_secret: config.CLOUDINARY.API_SECRET,
});

/**
 * Utility: Extract text from PDF or DOCX file
 */
const extractTextFromFile = async (file) => {
  if (!file) throw new Error("No file provided");

  const dataBuffer = fs.readFileSync(file.path);

  if (file.mimetype === "application/pdf") {
    const data = await pdfParse(dataBuffer);
    return data.text;
  }

  if (file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    const result = await mammoth.extractRawText({ path: file.path });
    return result.value;
  }

  throw new Error("Unsupported file format. Please use PDF or DOCX.");
};

/**
 * Utility: Upload file to Cloudinary and return public_id
 */
const uploadToCloudinary = async (filePath) => {
  try {
    const res = await cloudinary.uploader.upload(filePath, { resource_type: "auto" });
    return res.public_id;
  } catch (error) {
    console.error("Cloudinary upload failed:", error.message);
    return "upload_failed";
  }
};

/**
 * Main Resume Analysis Controller
 */
export const resumeAnalysis = catchAsync(async (req, res, next) => {
  const { jobDescription } = req.body;
  const file = req.file;

  if (!file || !jobDescription) {
    if (file?.path) fs.unlinkSync(file.path);
    return next(new ErrorHandler("Resume file and job description are required.", 400));
  }

  try {
    // 1. Extract text (critical step)
    const resumeText = await extractTextFromFile(file);

    // 2. Parallel jobs: AI Analysis and Cloudinary Storage
    const [analysisResult, fileid] = await Promise.all([
      analyzeResumeFull(resumeText, jobDescription),
      uploadToCloudinary(file.path)
    ]);

    // Cleanup local file immediately
    if (fs.existsSync(file.path)) fs.unlinkSync(file.path);

    if (!analysisResult) {
      return next(new ErrorHandler("AI failed to process the resume. Please try again.", 500));
    }

    // 3. Persist results
    const user = await User.findById(req.user._id);
    if (!user) return next(new ErrorHandler("User consistency error.", 404));

    const { extraction, analysis } = analysisResult;
    const newResumeEntry = {
      fileid,
      jobDescription,
      ...extraction,
      ...analysis,
      uploadedAt: new Date()
    };

    user.resumes.push(newResumeEntry);
    await user.save();

    // Invalidate cache
    await redisClient.del(`user:${user._id}`);

    res.status(200).json({
      success: true,
      message: "Resume processed successfully",
      data: user.resumes[user.resumes.length - 1],
    });

  } catch (error) {
    // Final safety cleanup
    if (file?.path && fs.existsSync(file.path)) fs.unlinkSync(file.path);
    return next(new ErrorHandler(error.message, 500));
  }
});
