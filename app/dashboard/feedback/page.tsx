"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  Target,
  Smile,
  Gauge,
  MessageCircle,
  Lightbulb,
  ArrowRight,
  RefreshCw,
  Clock,
  HelpCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { analyzeAnswer } from "@/lib/data"

interface AnswerRecord {
  question: { category: string; question: string }
  answer: string
  analysis: ReturnType<typeof analyzeAnswer>
}

interface SessionFeedback {
  sessionId: string
  answers: AnswerRecord[]
  overallScore: number
  avgConfidence: number
  avgSpeakingSpeed: number
  totalFillerWords: number
  duration: number
  questionsAnswered: number
}

// Default feedback for when there's no session data
const defaultFeedback: SessionFeedback = {
  sessionId: "demo",
  answers: [
    {
      question: { category: "HR", question: "Tell me about yourself." },
      answer:
        "I believe my experience in software development, um, has prepared me well for this role. I have, like, worked on several projects where I actually led the team and basically delivered results on time.",
      analysis: {
        confidenceScore: 68,
        sentiment: "Neutral",
        speakingSpeed: 145,
        fillerWords: { um: 1, like: 1, actually: 1, basically: 1 },
        totalFillerWords: 4,
        wordCount: 35,
        suggestions: [
          "Try to reduce filler words and pause briefly between sentences to sound more confident.",
          "Use more positive language to convey enthusiasm about the opportunity.",
        ],
      },
    },
  ],
  overallScore: 68,
  avgConfidence: 68,
  avgSpeakingSpeed: 145,
  totalFillerWords: 4,
  duration: 5,
  questionsAnswered: 1,
}

export default function FeedbackPage() {
  const [feedback, setFeedback] = useState<SessionFeedback>(defaultFeedback)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const storedFeedback = sessionStorage.getItem("interviewFeedback")
    if (storedFeedback) {
      try {
        const parsed = JSON.parse(storedFeedback)
        setFeedback(parsed)
      } catch {
        // Use default feedback if parsing fails
      }
    }
    setIsLoading(false)
  }, [])

  const sentimentColor = {
    Positive: "text-chart-2 bg-chart-2/10",
    Neutral: "text-chart-3 bg-chart-3/10",
    Negative: "text-chart-4 bg-chart-4/10",
  }

  // Aggregate filler words across all answers
  const aggregatedFillerWords: Record<string, number> = {}
  feedback.answers.forEach((a) => {
    Object.entries(a.analysis.fillerWords).forEach(([word, count]) => {
      aggregatedFillerWords[word] = (aggregatedFillerWords[word] || 0) + count
    })
  })
  const fillerWordsArray = Object.entries(aggregatedFillerWords).sort((a, b) => b[1] - a[1])

  // Get overall sentiment
  const sentimentCounts = { Positive: 0, Neutral: 0, Negative: 0 }
  feedback.answers.forEach((a) => {
    sentimentCounts[a.analysis.sentiment]++
  })
  const overallSentiment = (Object.entries(sentimentCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    "Neutral") as "Positive" | "Neutral" | "Negative"

  // Aggregate suggestions
  const allSuggestions = Array.from(
    new Set(feedback.answers.flatMap((a) => a.analysis.suggestions))
  ).slice(0, 5)

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <p className="text-muted-foreground">Loading feedback...</p>
      </div>
    )
  }

  return (
    <div className="p-6 pt-16 lg:pt-6">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Interview Feedback</h1>
          <p className="text-muted-foreground">
            Performance report for your interview session ({feedback.questionsAnswered} question
            {feedback.questionsAnswered !== 1 ? "s" : ""} answered)
          </p>
        </div>

        {/* Score Cards Grid */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <Target className="h-7 w-7 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground">Overall Score</p>
                <p className="text-3xl font-bold text-foreground">{feedback.overallScore}%</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-chart-1/10">
                  <Target className="h-7 w-7 text-chart-1" />
                </div>
                <p className="text-sm text-muted-foreground">Confidence</p>
                <p className="text-3xl font-bold text-foreground">{feedback.avgConfidence}%</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div
                  className={`mb-3 flex h-14 w-14 items-center justify-center rounded-full ${sentimentColor[overallSentiment]}`}
                >
                  <Smile className="h-7 w-7" />
                </div>
                <p className="text-sm text-muted-foreground">Sentiment</p>
                <p className="text-xl font-bold text-foreground">{overallSentiment}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-chart-2/10">
                  <Gauge className="h-7 w-7 text-chart-2" />
                </div>
                <p className="text-sm text-muted-foreground">Speaking Speed</p>
                <p className="text-2xl font-bold text-foreground">{feedback.avgSpeakingSpeed}</p>
                <p className="text-xs text-muted-foreground">wpm</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-chart-4/10">
                  <MessageCircle className="h-7 w-7 text-chart-4" />
                </div>
                <p className="text-sm text-muted-foreground">Filler Words</p>
                <p className="text-3xl font-bold text-foreground">{feedback.totalFillerWords}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Session Info */}
        <Card className="mb-6">
          <CardContent className="flex items-center justify-between py-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <HelpCircle className="h-4 w-4" />
                <span>{feedback.questionsAnswered} Questions</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{feedback.duration} min</span>
              </div>
            </div>
            <Badge variant="secondary">
              Session completed {new Date().toLocaleDateString()}
            </Badge>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Filler Words Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Detected Filler Words</CardTitle>
              <CardDescription>
                {feedback.totalFillerWords} filler words detected across all responses
              </CardDescription>
            </CardHeader>
            <CardContent>
              {fillerWordsArray.length > 0 ? (
                <div className="space-y-4">
                  {fillerWordsArray.slice(0, 6).map(([word, count]) => (
                    <div key={word}>
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-sm font-medium text-foreground">&quot;{word}&quot;</span>
                        <Badge variant="secondary">{count}x</Badge>
                      </div>
                      <Progress value={Math.min((count / 10) * 100, 100)} className="h-2" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-chart-2/10">
                    <Target className="h-6 w-6 text-chart-2" />
                  </div>
                  <p className="font-medium text-foreground">Great job!</p>
                  <p className="text-sm text-muted-foreground">No filler words detected</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Suggestions */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-chart-3" />
                <CardTitle>Suggestions for Improvement</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {allSuggestions.map((suggestion, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                      {index + 1}
                    </span>
                    <p className="text-sm text-muted-foreground">{suggestion}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Question-by-Question Breakdown */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Question-by-Question Breakdown</CardTitle>
            <CardDescription>Review each of your answers and their analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {feedback.answers.map((record, index) => (
                <AccordionItem key={index} value={`question-${index}`}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-3 text-left">
                      <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-medium">
                        {index + 1}
                      </span>
                      <div>
                        <Badge variant="outline" className="mb-1">
                          {record.question.category}
                        </Badge>
                        <p className="text-sm font-medium text-foreground line-clamp-1">
                          {record.question.question}
                        </p>
                      </div>
                      <Badge
                        variant="secondary"
                        className={`ml-auto ${
                          record.analysis.confidenceScore >= 70
                            ? "bg-chart-2/10 text-chart-2"
                            : record.analysis.confidenceScore >= 50
                              ? "bg-chart-3/10 text-chart-3"
                              : "bg-chart-4/10 text-chart-4"
                        }`}
                      >
                        {record.analysis.confidenceScore}%
                      </Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4 pt-2">
                      <div>
                        <p className="mb-1 text-xs font-medium text-muted-foreground uppercase">
                          Your Answer
                        </p>
                        <p className="text-sm text-foreground leading-relaxed">{record.answer}</p>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-4">
                        <div className="rounded-lg bg-secondary/50 p-3 text-center">
                          <p className="text-xs text-muted-foreground">Confidence</p>
                          <p className="text-lg font-semibold text-foreground">
                            {record.analysis.confidenceScore}%
                          </p>
                        </div>
                        <div className="rounded-lg bg-secondary/50 p-3 text-center">
                          <p className="text-xs text-muted-foreground">Sentiment</p>
                          <p className="text-lg font-semibold text-foreground">
                            {record.analysis.sentiment}
                          </p>
                        </div>
                        <div className="rounded-lg bg-secondary/50 p-3 text-center">
                          <p className="text-xs text-muted-foreground">Filler Words</p>
                          <p className="text-lg font-semibold text-foreground">
                            {record.analysis.totalFillerWords}
                          </p>
                        </div>
                        <div className="rounded-lg bg-secondary/50 p-3 text-center">
                          <p className="text-xs text-muted-foreground">Word Count</p>
                          <p className="text-lg font-semibold text-foreground">
                            {record.analysis.wordCount}
                          </p>
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Link href="/dashboard/interview">
            <Button className="w-full gap-2 sm:w-auto">
              <RefreshCw className="h-4 w-4" />
              Start New Interview
            </Button>
          </Link>
          <Link href="/dashboard/analytics">
            <Button variant="outline" className="w-full gap-2 sm:w-auto">
              View Full Analytics
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="outline" className="w-full gap-2 sm:w-auto">
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
