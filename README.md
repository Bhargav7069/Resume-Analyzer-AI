# AI Resume Analyzer

An AI-powered MERN stack web app that analyzes resumes against job descriptions. It generates match scores, skill gap analysis, and section-wise feedback using Google Gemini API.

---

## 🚀 Features

- Upload resumes (PDF/DOCX)  
- Input job description  
- AI-based analysis:  
  - Match Score  
  - Missing Skills  
  - Section Feedback  
- Downloadable PDF report  
- JWT Authentication  
- Cloudinary for file storage  

---

## 🛠 Tech Stack

**Frontend:** React.js (Vite), CSS, Redux Toolkit, Axios  
**Backend:** Node.js, Express.js, MongoDB, Cloudinary, Google Gemini API, JWT  

---

## ⚙ Installation

### Backend
Navigate to backend folder:
```bash
cd backend
npm install
npm run dev

PORT=8000
MONGO_URI=your_mongodb_connection_string
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
JWT_SECRET=your_jwt_secret

cd frontend
npm install
npm run dev

📄 Usage
Run backend and frontend servers.
Open your browser at http://localhost:5173 (or the port Vite shows).
Upload a resume and input a job description.
View AI analysis and download PDF report.

⚠ Notes
Ensure Google Gemini API key is correctly set in your backend.
Cloudinary is used for file uploads; free-tier account works fine for testing.
JWT authentication secures routes; make sure JWT_SECRET is kept private.
