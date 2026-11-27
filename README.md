# StudyBuddy – AI Study Assistant

## Setup Instructions

1. **Extract ZIP** and open `studybuddy-project` in VS Code.
2. **Backend Setup:**
   - Copy `backend/.env.example` to `backend/.env` and add your `MONGO_URI` and `GEMINI_API_KEY`.
   - Open terminal in `backend/` and run:
     ```bash
     npm install
     npx nodemon server.js
     ```
3. **Frontend Setup:**
   - Open a second terminal in `frontend/` and run:
     ```bash
     npm install
     npm run dev
     ```
4. Open the URL shown by Vite (usually `http://localhost:5174`) in your browser.
