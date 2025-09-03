📝 AI Resume Analyzer

An AI-powered MERN stack web app that analyzes resumes against job descriptions. It generates match scores, skill gap analysis, and section-wise feedback using Google Gemini API.

🚀 Features

Upload resumes (PDF/DOCX)

Input job description

AI-based analysis:

Match Score

Missing Skills

Section Feedback

Downloadable PDF report

JWT Authentication

Cloudinary for file storage

🛠️ Tech Stack

Frontend: React.js (Vite), css,  Redux Toolkit, Axios
Backend: Node.js, Express.js, MongoDB, Cloudinary, Google Gemini API, JWT

⚙️ Installation
Backend
cd backend
npm install
npm run dev


Create .env in /backend:

PORT=5000
MONGO_URI=your_mongodb_connection_string
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
GOOGLE_API_KEY=your_google_gemini_api_key
ACCESS_TOKEN_SECRET=your_access_token_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret

Frontend
cd frontend
npm install
npm run dev

📊 API Routes
Method	Endpoint	Description
POST	/api/auth/register	Register user
POST	/api/auth/login	Login user
POST	/api/resume/analyze	Analyze resume
GET	/api/user/profile	Get profile


📄 License

MIT