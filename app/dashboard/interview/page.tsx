"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { Mic, MicOff, Clock, Send, Lightbulb, XCircle, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  getRandomizedQuestions,
  analyzeAnswer,
  saveInterviewSession,
  generateSessionId,
  TOTAL_QUESTIONS,
} from "@/lib/data"
import { useSpeechRecognition } from "@/hooks/use-speech-recognition"
import type { InterviewQuestion } from "@/lib/types"

interface AnswerRecord {
  question: InterviewQuestion
  answer: string
  analysis: ReturnType<typeof analyzeAnswer>
}

export default function InterviewPage() {
  const router = useRouter()
  const [questions, setQuestions] = useState<InterviewQuestion[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answer, setAnswer] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [timer, setTimer] = useState(0)
  const [sessionTimer, setSessionTimer] = useState(0)
  const [isTimerRunning, setIsTimerRunning] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [answers, setAnswers] = useState<AnswerRecord[]>([])
  const [isCompleted, setIsCompleted] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const sessionIdRef = useRef(generateSessionId())
  const sessionStartRef = useRef<number>(Date.now())

  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition()

  // Sync transcript to answer
  useEffect(() => {
    if (transcript) {
      setAnswer(transcript)
    }
  }, [transcript])

  // Initialize with randomized or AI-generated questions
  useEffect(() => {
    async function initQuestions() {
      setIsLoading(true)
      const resumeText = sessionStorage.getItem("resumeText")
      
      if (resumeText) {
        try {
          const res = await fetch("/api/generate-questions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ resumeText }),
          })
          
          if (res.ok) {
            const data = await res.json()
            console.log("AI Questions received:", data.questions)
            if (data.questions && data.questions.length > 0) {
              setQuestions(data.questions)
              setIsLoading(false)
              return
            }
          } else {
            console.error("AI Question API failed:", await res.text())
          }
        } catch (error) {
          console.error("Failed to generate AI questions:", error)
        }
      } else {
        console.log("No resumeText found in sessionStorage, using defaults.")
      }
      
      // Fallback or default
      const randomQuestions = getRandomizedQuestions(TOTAL_QUESTIONS)
      setQuestions(randomQuestions)
      setIsLoading(false)
    }

    initQuestions()
    sessionStartRef.current = Date.now()
  }, [])

  // Question timer
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (isTimerRunning && !isCompleted) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1)
      }, 1000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isTimerRunning, isCompleted])

  // Session timer
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (!isCompleted && !isLoading) {
      interval = setInterval(() => {
        setSessionTimer((prev) => prev + 1)
      }, 1000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isCompleted, isLoading])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex) / TOTAL_QUESTIONS) * 100

  const toggleRecording = useCallback(() => {
    if (!isListening) {
      startListening()
      setIsTimerRunning(true)
    } else {
      stopListening()
      setIsTimerRunning(false)
    }
  }, [isListening, startListening, stopListening])

  const handleCompleteInterview = useCallback(async (finalAnswers: AnswerRecord[]) => {
    // Calculate aggregate stats
    const totalFillerWords = finalAnswers.reduce((acc, a) => acc + a.analysis.totalFillerWords, 0)
    const avgConfidence = Math.round(
      finalAnswers.reduce((acc, a) => acc + a.analysis.confidenceScore, 0) / finalAnswers.length
    )
    const avgSpeakingSpeed = Math.round(
      finalAnswers.reduce((acc, a) => acc + a.analysis.speakingSpeed, 0) / finalAnswers.length
    )
    const duration = Math.round(sessionTimer / 60) || 1
    const overallScore = Math.round(avgConfidence * 0.6 + Math.max(0, 100 - totalFillerWords * 2) * 0.4)

    // Save session
    const session = {
      id: sessionIdRef.current,
      date: new Date().toISOString(),
      score: overallScore,
      confidenceLevel: avgConfidence,
      duration,
      questionsAnswered: finalAnswers.length,
      fillerWordCount: totalFillerWords,
      speakingSpeed: avgSpeakingSpeed,
    }
    await saveInterviewSession(session)

    // Store feedback data for the feedback page
    const feedbackData = {
      sessionId: sessionIdRef.current,
      answers: finalAnswers,
      overallScore,
      avgConfidence,
      avgSpeakingSpeed,
      totalFillerWords,
      duration,
      questionsAnswered: finalAnswers.length,
    }
    sessionStorage.setItem("interviewFeedback", JSON.stringify(feedbackData))

    setIsCompleted(true)
  }, [sessionTimer])

  const handleSubmit = async () => {
    if (!answer.trim() || !currentQuestion) return

    setIsSubmitting(true)
    const analysis = analyzeAnswer(answer)

    const newAnswer: AnswerRecord = {
      question: currentQuestion,
      answer,
      analysis,
    }

    const updatedAnswers = [...answers, newAnswer]
    setAnswers(updatedAnswers)

    // Simulate processing
    await new Promise((resolve) => setTimeout(resolve, 500))

    // Check if this was the last question
    if (currentQuestionIndex >= TOTAL_QUESTIONS - 1) {
      handleCompleteInterview(updatedAnswers)
    } else {
      // Move to next question
      setCurrentQuestionIndex((prev) => prev + 1)
      setAnswer("")
      resetTranscript()
      setTimer(0)
      setIsTimerRunning(false)
    }

    setIsSubmitting(false)
  }

  const handleEndEarly = () => {
    if (answers.length > 0) {
      handleCompleteInterview(answers)
    } else {
      router.push("/dashboard")
    }
  }

  const handleStartTyping = () => {
    if (!isTimerRunning) {
      setIsTimerRunning(true)
    }
  }

  const handleViewFeedback = () => {
    router.push("/dashboard/feedback")
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <p className="text-muted-foreground">Loading interview questions...</p>
      </div>
    )
  }

  // Completion Screen
  if (isCompleted) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <Card className="mx-auto max-w-md text-center">
          <CardContent className="pt-8 pb-8">
            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-chart-2/10">
                <CheckCircle className="h-10 w-10 text-chart-2" />
              </div>
            </div>
            <h2 className="mb-2 text-2xl font-bold text-foreground">Interview Completed!</h2>
            <p className="mb-6 text-muted-foreground">
              Great job! You answered {answers.length} question{answers.length !== 1 ? "s" : ""} in{" "}
              {formatTime(sessionTimer)}.
            </p>
            <div className="flex flex-col gap-3">
              <Button onClick={handleViewFeedback} className="w-full">
                View Feedback Report
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push("/dashboard")}
                className="w-full"
              >
                Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6 pt-16 lg:pt-6">
      <div className="mx-auto max-w-3xl">
        {/* Header with Progress */}
        <div className="mb-6">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Mock Interview</h1>
              <p className="text-muted-foreground">
                Question {currentQuestionIndex + 1} of {TOTAL_QUESTIONS}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="font-mono text-lg font-medium text-foreground">
                  {formatTime(sessionTimer)}
                </span>
              </div>
              <Button variant="destructive" size="sm" onClick={handleEndEarly} className="gap-2">
                <XCircle className="h-4 w-4" />
                End Early
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium text-foreground">
                {currentQuestionIndex}/{TOTAL_QUESTIONS} completed
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>

        {/* Question Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Badge variant="secondary" className="mb-2">
                {currentQuestion?.category}
              </Badge>
              <span className="text-sm text-muted-foreground">
                Time on question: {formatTime(timer)}
              </span>
            </div>
            <CardTitle className="text-xl leading-relaxed">{currentQuestion?.question}</CardTitle>
          </CardHeader>
        </Card>

        {/* Answer Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Your Answer</CardTitle>
            <CardDescription>
              Use the microphone to record your answer, or type your response below
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Type your answer here, or click the microphone button to record..."
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onFocus={handleStartTyping}
              rows={6}
              className="resize-none bg-background"
            />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant={isListening ? "destructive" : "secondary"}
                  size="lg"
                  onClick={toggleRecording}
                  className="gap-2"
                >
                  {isListening ? (
                    <>
                      <MicOff className="h-5 w-5" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="h-5 w-5" />
                      Record Answer
                    </>
                  )}
                </Button>
                {isListening && (
                  <span className="flex items-center gap-2 text-sm text-destructive">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-destructive" />
                    Recording...
                  </span>
                )}
              </div>
              <Button
                onClick={handleSubmit}
                disabled={!answer.trim() || isSubmitting}
                className="gap-2"
              >
                <Send className="h-4 w-4" />
                {isSubmitting
                  ? "Analyzing..."
                  : currentQuestionIndex >= TOTAL_QUESTIONS - 1
                    ? "Submit & Finish"
                    : "Submit & Next"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tips Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-chart-3" />
              <CardTitle className="text-lg">Interview Tips</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Take a moment to organize your thoughts before answering</li>
              <li>Use the STAR method: Situation, Task, Action, Result</li>
              <li>Be specific and provide concrete examples</li>
              <li>Speak clearly and at a moderate pace</li>
              <li>Avoid filler words like &quot;um&quot;, &quot;uh&quot;, &quot;like&quot;</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
