const User = require("../models/user.model");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Gemini setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Function to generate insights from Gemini
const generateResumeInsights = async (resumeData, jobDescription) => {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
Analyze the resume against the job description and return ONLY a valid JSON object with the following structure:

{
  "matchingScore": number (0–100),
  "skillGapAnalysis": {
      "missingSkills": [array of missing required skills],
      "partiallyMatchingSkills": [array of partially present skills],
      "strongMatchingSkills": [array of strong matching skills]
  },
  "sectionWiseAnalysis": {
      "Education": "short feedback",
      "Experience": "short feedback",
      "Skills": "short feedback",
      "Projects": "short feedback",
      "Certifications": "short feedback",
      "Achievements": "short feedback"
  },
  "overallAnalysis": "1–2 sentence summary"
}

⚡ RULES:
- missingSkills must include ALL absent skills from job description.
- Response MUST be pure JSON (no markdown, no backticks).

Resume:
${resumeData}

Job Description:
${jobDescription}
`;

    try {
        const result = await model.generateContent(prompt);
        let textContent = result.response.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!textContent) throw new Error("No text content found in Gemini response.");

        // Robust cleanup of backticks/markdown
        textContent = textContent
            .replace(/^\s*```json\s*/i, "")
            .replace(/^\s*```\s*/i, "")
            .replace(/```\s*$/i, "")
            .trim();


        // Ensure JSON looks complete
        if (!textContent.endsWith("}")) {
            console.warn("Gemini response seems incomplete, skipping parsing.");
            return null;
        }

        // Parse JSON safely
        let parsed = null;
        try {
            parsed = JSON.parse(textContent);
        } catch (err) {
            console.error("Gemini returned invalid JSON:", textContent);
            return null;
        }

        return parsed;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        return null;
    }
};

// Retry wrapper for Gemini API (handles overload / partial responses)
const retryGemini = async (resumeData, jobDescription, retries = 3, delay = 2000) => {
    for (let i = 0; i < retries; i++) {
        const insights = await generateResumeInsights(resumeData, jobDescription);
        if (insights) return insights;
        console.warn(`Retry ${i + 1}/${retries} due to incomplete response or service overload.`);
        await new Promise(r => setTimeout(r, delay)); // wait before retrying
    }
    return null;
};

// Controller to generate insights from stored resumes
exports.generateResumeInsightsFromDb = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);
        const latestResume = user?.resumes?.[user.resumes.length - 1];

        if (!latestResume) {
            return res.status(400).json({ message: "No resume data found for this user." });
        }

        if (!latestResume.jobDescription) {
            return res.status(400).json({ message: "Job description is required." });
        }

        const resumeData = `
Education: ${Array.isArray(latestResume.education)
                ? latestResume.education.map(e => `${e.degree} at ${e.institution} (${e.year})`).join("; ")
                : latestResume.education || ""}
Experience: ${Array.isArray(latestResume.experience)
                ? latestResume.experience.map(exp => `${exp.role} at ${exp.company} (${exp.duration})`).join("; ")
                : latestResume.experience || ""}
Skills: ${Array.isArray(latestResume.skills) ? latestResume.skills.join(", ") : latestResume.skills || ""}
Certifications: ${Array.isArray(latestResume.certifications) ? latestResume.certifications.join(", ") : latestResume.certifications || ""}
Projects: ${Array.isArray(latestResume.projects) ? latestResume.projects.map(p => p.name).join(", ") : latestResume.projects || ""}
Achievements: ${Array.isArray(latestResume.achievements) ? latestResume.achievements.join(", ") : latestResume.achievements || ""}
Summary: ${latestResume.summary || ""}
`;

        // Get insights using Gemini with retry
        const insights = await retryGemini(resumeData, latestResume.jobDescription);

        if (!insights) {
            return res.status(503).json({ message: "Gemini API overloaded or returned incomplete response. Please try again later." });
        }

        // Save insights
        latestResume.matchingScore = insights.matchingScore;
        latestResume.skillGapAnalysis = insights.skillGapAnalysis || { missingSkills: [], partiallyMatchingSkills: [], strongMatchingSkills: [] };
        latestResume.sectionWiseAnalysis = insights.sectionWiseAnalysis || {};
        latestResume.overallAnalysis = insights.overallAnalysis;

        await user.save();

        res.status(200).json({
            success: true,
            message: "Resume insights generated and saved successfully.",
            data: latestResume,
        });

    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};
