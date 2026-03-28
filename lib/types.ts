export interface InterviewQuestion {
  category: "HR" | "Technical" | "Behavioral"
  question: string
}

export interface InterviewSession {
  id: string
  userId?: string
  date: string
  score: number
  confidenceLevel: number
  duration: number
  questionsAnswered: number
  fillerWordCount: number
  speakingSpeed: number
}

export interface FeedbackData {
  confidenceScore: number
  sentiment: "Positive" | "Neutral" | "Negative"
  speakingSpeed: number
  fillerWords: Record<string, number>
  suggestions: string[]
  answer: string
  question: string
}

export interface User {
  id: string
  email: string
  name: string
  resumeFileName?: string
}
