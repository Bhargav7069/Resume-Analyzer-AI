require("dotenv").config();
const cloudinary = require("cloudinary").v2;
const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require("fs");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const User = require("../models/user.model");

// Cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Gemini setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Upload to Cloudinary
const uploadToCloudinary = async (filePath) => {
  const res = await cloudinary.uploader.upload(filePath, { resource_type: "auto" });
  return res.public_id;
};

// Extract text from PDF/DOCX
const extractTextFromFile = async (file) => {
  if (file.mimetype === "application/pdf") {
    const dataBuffer = fs.readFileSync(file.path);
    return (await pdfParse(dataBuffer)).text;
  } else if (file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    return (await mammoth.extractRawText({ path: file.path })).value;
  } else {
    throw new Error("Unsupported file type. Upload a PDF or DOCX.");
  }
};

// Gemini Extraction
const extractWithGemini = async (resumeText) => {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
Extract the following information from this resume.
Return the output STRICTLY as a JSON object with the following keys: "education", "experience", "skills", "certifications", "projects", "achievements", "summary".
Each value should be a single string containing the extracted information for that section. If a section is not found, its value should be an empty string.

Resume:
${resumeText}

VERY IMPORTANT: Only return pure JSON. No explanations or formatting.
`;

  const result = await model.generateContent(prompt);
  const responseText = (await result.response).text();

  try {
    let cleanedText = responseText.trim().replace(/^```json|```/g, "").trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("Error parsing Gemini extraction response:", error);
    return { education: "", experience: "", skills: "", certifications: "", projects: "", achievements: "", summary: "" };
  }
};

// Gemini Analysis
const generateInsights = async (resumeText, jobDescription) => {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
Given the resume and job description below, generate the following:
- matchingScore (number between 0 and 100)
- skillGapAnalysis
- sectionWiseAnalysis
- overallAnalysis

Return the result in JSON format.

Resume:
${resumeText}

Job Description:
${jobDescription}
`;

  const result = await model.generateContent(prompt);
  const responseText = (await result.response).text();

  try {
    return JSON.parse(responseText);
  } catch (error) {
    console.error("Error parsing Gemini insights response:", error);
    return { rawResponse: responseText };
  }
};

// Main analysis controller
exports.resumeAnalysis = async (req, res) => {
  try {
    const userId = req.user._id;
    const { jobDescription } = req.body;
    const file = req.file;

    if (!file || !jobDescription) {
      return res.status(400).json({ message: "Resume file and job description are required." });
    }

    const resumeText = await extractTextFromFile(file);
    const fileid = await uploadToCloudinary(file.path);
    fs.unlinkSync(file.path);

    const extracted = await extractWithGemini(resumeText);
    const insights = await generateInsights(resumeText, jobDescription);

    const user = await User.findById(userId);
    user.resumes.push({ fileid, ...extracted, ...insights, jobDescription });
    await user.save();

    res.status(200).json({
      success: true,
      message: "Resume uploaded successfully.",
      data: user.resumes.slice(-1)[0],
    });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};
