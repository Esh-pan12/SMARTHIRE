import type { InterviewQuestion, InterviewSession } from "./types"

export const interviewQuestions: InterviewQuestion[] = [
  { category: "HR", question: "Tell me about yourself." },
  { category: "HR", question: "Why do you want to work at our company?" },
  { category: "HR", question: "What are your strengths and weaknesses?" },
  { category: "HR", question: "Describe a challenge you faced and how you solved it." },
  { category: "HR", question: "Where do you see yourself in five years?" },
  { category: "Technical", question: "Explain object-oriented programming." },
  { category: "Technical", question: "What is the difference between stack and queue?" },
  { category: "Technical", question: "Explain time complexity with an example." },
  { category: "Technical", question: "What is the difference between SQL and NoSQL databases?" },
  { category: "Behavioral", question: "Tell me about a time you worked in a team." },
  { category: "Behavioral", question: "How do you handle stress or pressure?" },
  { category: "Behavioral", question: "Describe a time you had to learn something quickly." },
]

export const FILLER_WORDS = ["um", "uh", "like", "actually", "basically", "so", "you know", "i mean", "sort of", "kind of"]

export const TOTAL_QUESTIONS = 5

const initialMockHistory: InterviewSession[] = [
  {
    id: "1",
    date: "2026-03-24T14:30:00",
    score: 78,
    confidenceLevel: 72,
    duration: 15,
    questionsAnswered: 5,
    fillerWordCount: 12,
    speakingSpeed: 145,
  },
  {
    id: "2",
    date: "2026-03-22T10:15:00",
    score: 72,
    confidenceLevel: 68,
    duration: 12,
    questionsAnswered: 4,
    fillerWordCount: 18,
    speakingSpeed: 158,
  },
  {
    id: "3",
    date: "2026-03-20T16:45:00",
    score: 65,
    confidenceLevel: 60,
    duration: 10,
    questionsAnswered: 4,
    fillerWordCount: 24,
    speakingSpeed: 162,
  },
  {
    id: "4",
    date: "2026-03-18T09:00:00",
    score: 58,
    confidenceLevel: 55,
    duration: 8,
    questionsAnswered: 3,
    fillerWordCount: 32,
    speakingSpeed: 170,
  },
]

const STORAGE_KEY = "smarthire_interview_history"

export async function getInterviewHistory(): Promise<InterviewSession[]> {
  if (typeof window === "undefined") return []
  try {
    const res = await fetch('/api/sessions')
    if (!res.ok) return []
    const data = await res.json()
    return data as InterviewSession[]
  } catch {
    return []
  }
}

export async function saveInterviewSession(session: InterviewSession): Promise<void> {
  if (typeof window === "undefined") return
  try {
    await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(session),
    })
  } catch {
    // ignore errors
  }
}

export function getRandomizedQuestions(count: number = TOTAL_QUESTIONS): InterviewQuestion[] {
  const shuffled = [...interviewQuestions].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

export function getRandomQuestion(): InterviewQuestion {
  return interviewQuestions[Math.floor(Math.random() * interviewQuestions.length)]
}

export function analyzeAnswer(answer: string): {
  fillerWords: Record<string, number>
  totalFillerWords: number
  wordCount: number
  speakingSpeed: number
  confidenceScore: number
  sentiment: "Positive" | "Neutral" | "Negative"
  suggestions: string[]
} {
  const words = answer.toLowerCase().split(/\s+/).filter(Boolean)
  const wordCount = words.length
  
  const fillerWords: Record<string, number> = {}
  let totalFillerWords = 0

  FILLER_WORDS.forEach((filler) => {
    const regex = new RegExp(`\\b${filler}\\b`, "gi")
    const matches = answer.toLowerCase().match(regex)
    if (matches) {
      fillerWords[filler] = matches.length
      totalFillerWords += matches.length
    }
  })

  const fillerRatio = wordCount > 0 ? totalFillerWords / wordCount : 0
  const confidenceScore = Math.max(0, Math.min(100, Math.round(100 - fillerRatio * 500 + Math.random() * 10)))
  
  const speakingSpeed = Math.round(130 + Math.random() * 40)

  let sentiment: "Positive" | "Neutral" | "Negative" = "Neutral"
  const positiveWords = ["excited", "passionate", "love", "great", "excellent", "achieved", "success", "proud", "happy", "enjoy"]
  const negativeWords = ["hate", "dislike", "failed", "bad", "terrible", "awful", "worst", "never"]
  
  const hasPositive = positiveWords.some((word) => answer.toLowerCase().includes(word))
  const hasNegative = negativeWords.some((word) => answer.toLowerCase().includes(word))
  
  if (hasPositive && !hasNegative) sentiment = "Positive"
  else if (hasNegative && !hasPositive) sentiment = "Negative"

  const suggestions: string[] = []
  if (totalFillerWords > 3) {
    suggestions.push("Try to reduce filler words and pause briefly between sentences to sound more confident.")
  }
  if (wordCount < 30) {
    suggestions.push("Consider providing more detailed answers with specific examples.")
  }
  if (wordCount > 200) {
    suggestions.push("Try to be more concise while keeping key points.")
  }
  if (!hasPositive) {
    suggestions.push("Use more positive language to convey enthusiasm about the opportunity.")
  }
  if (suggestions.length === 0) {
    suggestions.push("Great response! Keep practicing to maintain consistency.")
  }

  return {
    fillerWords,
    totalFillerWords,
    wordCount,
    speakingSpeed,
    confidenceScore,
    sentiment,
    suggestions,
  }
}

export function generateSessionId(): string {
  return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}
