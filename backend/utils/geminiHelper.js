import { GoogleGenerativeAI } from "@google/generative-ai";
import config from "../config/config.js";

const genAI = new GoogleGenerativeAI(config.GEMINI_API_KEY);
const MODEL_NAME = "gemini-2.5-flash";

/**
 * Robust JSON parsing for Gemini responses
 * @param {string} textContent 
 * @returns {object|null}
 */
export const parseGeminiResponse = (textContent) => {
    try {
        const cleanedText = textContent
            .trim()
            .replace(/^```json\s*/i, "")
            .replace(/^\s*```\s*/i, "")
            .replace(/```\s*$/i, "")
            .trim();

        return JSON.parse(cleanedText);
    } catch (error) {
        console.error("Gemini JSON Parsing Error:", error);
        return null;
    }
};

/**
    * Unified function to call Gemini and parse its response
    * @param {string} prompt 
    * @returns {object|null}
    */
export const callGemini = async (prompt) => {
    try {
        const model = genAI.getGenerativeModel({ model: MODEL_NAME });
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        return parseGeminiResponse(responseText);
    } catch (error) {
        console.error(`Gemini API Error for ${MODEL_NAME}:`, error);
        return null;
    }
};

/**
 * Generates both extraction and analysis in a single prompt to save tokens and time
 * @param {string} resumeText 
 * @param {string} jobDescription 
 */
export const analyzeResumeFull = async (resumeText, jobDescription) => {
    const prompt = `
    You are an advanced AI Resume Analyzer. Given the following resume text and job description, perform two tasks:
    1. Extract key sections from the resume.
    2. Analyze the resume against the job description.

    Resume Text:
    ${resumeText}

    Job Description:
    ${jobDescription}

    Return the output STRICTLY as a single JSON object with the following structure:
    {
        "extraction": {
            "education": "string",
            "experience": "string",
            "skills": "string",
            "certifications": "string",
            "projects": "string",
            "achievements": "string",
            "summary": "string"
        },
        "analysis": {
            "matchingScore": number (0-100),
            "skillGapAnalysis": {
                "missingSkills": ["string"],
                "partiallyMatchingSkills": ["string"],
                "strongMatchingSkills": ["string"]
            },
            "sectionWiseAnalysis": {
                "Education": "string",
                "Experience": "string",
                "Skills": "string",
                "Projects": "string",
                "Certifications": "string",
                "Achievements": "string"
            },
            "overallAnalysis": "string"
        }
    }

    RULES:
    - If a section is missing, provide an empty string or empty array.
    - Return ONLY pure JSON. No explanations, no markdown backticks.
    `;

    return await callGemini(prompt);
};
