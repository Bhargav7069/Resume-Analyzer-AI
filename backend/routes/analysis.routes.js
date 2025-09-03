    const express = require("express");
    const router = express.Router();
    const multer = require("multer");
    const path = require("path");
    const { resumeAnalysis } = require("../controllers/analysis.controller");
    const { isAuthenticated } = require("../middlewares/auth.middleware");

    // --- Multer Config ---
    const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/"); // Make sure "uploads" folder exists
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
    },
    });

    const fileFilter = (req, file, cb) => {
    const allowedTypes = [".pdf", ".doc", ".docx"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error("Only PDF, DOC, and DOCX files are allowed"), false);
    }
    };

    const upload = multer({ storage, fileFilter });

    // --- Routes ---
    router.post(
    "/resume",
    isAuthenticated,
    upload.single("resume"),
    resumeAnalysis
    );

    module.exports = router;
