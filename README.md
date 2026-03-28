# SmartHire AI - Production Upgrade

SmartHire is an AI-powered technical interview preparation platform designed to help candidates practice with real-time feedback and resume-tailored questions.

## 🚀 Features

- **Authentication & Security**: Secure login/registration using NextAuth.js.
- **Database Persistence**: Interview sessions and history saved to a persistent SQLite database via Prisma.
- **Speech Recognition**: Real-time voice-to-text transcription using the Web Speech API.
- **Google Gemini AI Integration**:
  - **Answer Analysis**: Detailed feedback on confidence, sentiment, and filler words.
  - **Resume-Tailored Questions**: Automatic question generation based on your uploaded PDF resume.
- **Advanced Analytics**: Visual dashboards showing performance trends, speaking speed, and filler word usage.

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 (App Router), Tailwind CSS, Lucide Icons, Shadcn UI.
- **Backend**: Next.js API Routes, NextAuth.js.
- **Database**: Prisma ORM with SQLite.
- **AI**: Google Generative AI (Gemini 1.5 Flash).
- **Audio**: Web Speech API.

## ⚙️ Setup Instructions

### 1. Environment Variables
Create a `.env.local` file in the root directory (use `.env.example` as a template):

```text
NEXTAUTH_SECRET=your_generated_secret
NEXTAUTH_URL=http://localhost:3000
DATABASE_URL="file:C:/path/to/your/project/prisma/dev.db" # Use absolute path
GEMINI_API_KEY=your_google_ai_studio_key
```

### 2. Database Initialization
Run the following commands to set up your local database:

```bash
npx prisma generate
npx prisma db push
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser.

## 📝 Usage

1. **Register/Login**: Create an account to save your progress.
2. **Upload Resume**: Go to the "Resume" tab and upload your PDF.
3. **Start Interview**: 
   - Choose "Mock Interview". 
   - If a resume is uploaded, questions will be tailored to your experience.
   - Use the "Record" button to speak your answers.
4. **View Feedback**: Get instant AI feedback after each session.
5. **Track Progress**: Use the Analytics dashboard to see your improvement over time.

## ⚠️ Known Limitations
- **Speech Recognition**: Works best in Google Chrome or Microsoft Edge.
- **Filler Words**: The browser API automatically simplifies speech. For precise disfluency detection in production, integrating OpenAI Whisper is recommended.

---
*Built for the HIRE Project - March 2026*
