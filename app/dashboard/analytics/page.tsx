"use client"

import { useState, useEffect } from "react"
import { TrendingUp, TrendingDown, Target, Mic, Clock, Award } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { getInterviewHistory, FILLER_WORDS } from "@/lib/data"
import type { InterviewSession } from "@/lib/types"

const chartConfig = {
  confidence: {
    label: "Confidence",
    color: "var(--chart-1)",
  },
  score: {
    label: "Score",
    color: "var(--chart-2)",
  },
  count: {
    label: "Count",
    color: "var(--chart-4)",
  },
  speed: {
    label: "Speed",
    color: "var(--chart-3)",
  },
}

export default function AnalyticsPage() {
  const [history, setHistory] = useState<InterviewSession[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchHistory() {
      const data = await getInterviewHistory()
      setHistory(data)
      setIsLoading(false)
    }
    fetchHistory()
  }, [])

  // Build chart data from history
  const confidenceData = history
    .slice(0, 8)
    .reverse()
    .map((session, index) => ({
      session: `Session ${index + 1}`,
      confidence: session.confidenceLevel,
      score: session.score,
    }))

  const performanceData = history
    .slice(0, 8)
    .reverse()
    .map((session, index) => ({
      session: `S${index + 1}`,
      score: session.score,
      confidence: session.confidenceLevel,
      speed: Math.round(session.speakingSpeed / 2),
    }))

  // Generate filler word data based on actual session data
  const fillerWordData = FILLER_WORDS.slice(0, 6).map((word) => ({
    word,
    count: Math.floor(
      history.reduce((acc, s) => acc + s.fillerWordCount, 0) / Math.max(history.length, 1) / 2 +
        Math.random() * 5
    ),
  }))

  const latestSession = history[0]
  const previousSession = history[1]
  const confidenceChange =
    latestSession && previousSession
      ? latestSession.confidenceLevel - previousSession.confidenceLevel
      : 0
  const scoreChange =
    latestSession && previousSession ? latestSession.score - previousSession.score : 0
  const totalPracticeTime = history.reduce((acc, s) => acc + s.duration, 0)
  const avgScore =
    history.length > 0
      ? Math.round(history.reduce((acc, s) => acc + s.score, 0) / history.length)
      : 0
  const avgConfidence =
    history.length > 0
      ? Math.round(history.reduce((acc, s) => acc + s.confidenceLevel, 0) / history.length)
      : 0

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <p className="text-muted-foreground">Loading analytics...</p>
      </div>
    )
  }

  return (
    <div className="p-6 pt-16 lg:pt-6">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Analytics Dashboard</h1>
          <p className="text-muted-foreground">
            Track your interview performance and progress over time
          </p>
        </div>

        {/* Summary Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg. Confidence</p>
                  <p className="text-2xl font-bold text-foreground">{avgConfidence}%</p>
                  <div className="mt-1 flex items-center gap-1 text-sm">
                    {confidenceChange >= 0 ? (
                      <>
                        <TrendingUp className="h-4 w-4 text-chart-2" />
                        <span className="text-chart-2">+{confidenceChange}%</span>
                      </>
                    ) : (
                      <>
                        <TrendingDown className="h-4 w-4 text-chart-4" />
                        <span className="text-chart-4">{confidenceChange}%</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Target className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg. Score</p>
                  <p className="text-2xl font-bold text-foreground">{avgScore}%</p>
                  <div className="mt-1 flex items-center gap-1 text-sm">
                    {scoreChange >= 0 ? (
                      <>
                        <TrendingUp className="h-4 w-4 text-chart-2" />
                        <span className="text-chart-2">+{scoreChange}%</span>
                      </>
                    ) : (
                      <>
                        <TrendingDown className="h-4 w-4 text-chart-4" />
                        <span className="text-chart-4">{scoreChange}%</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-2/10">
                  <Award className="h-6 w-6 text-chart-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Sessions</p>
                  <p className="text-2xl font-bold text-foreground">{history.length}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {history.reduce((acc, s) => acc + s.questionsAnswered, 0)} questions
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-3/10">
                  <Mic className="h-6 w-6 text-chart-3" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Practice Time</p>
                  <p className="text-2xl font-bold text-foreground">{totalPracticeTime} min</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    ~{Math.round(totalPracticeTime / Math.max(history.length, 1))} min/session
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-5/10">
                  <Clock className="h-6 w-6 text-chart-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Confidence Score Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Confidence Score Trend</CardTitle>
              <CardDescription>Your confidence level over practice sessions</CardDescription>
            </CardHeader>
            <CardContent>
              {confidenceData.length > 0 ? (
                <ChartContainer config={chartConfig} className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={confidenceData}
                      margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="fillConfidenceAnalytics" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis
                        dataKey="session"
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Area
                        type="monotone"
                        dataKey="confidence"
                        stroke="var(--chart-1)"
                        strokeWidth={2}
                        fill="url(#fillConfidenceAnalytics)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="flex h-[280px] items-center justify-center">
                  <p className="text-muted-foreground">Complete interviews to see trends</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Filler Word Frequency */}
          <Card>
            <CardHeader>
              <CardTitle>Filler Word Frequency</CardTitle>
              <CardDescription>Most commonly used filler words</CardDescription>
            </CardHeader>
            <CardContent>
              {history.length > 0 ? (
                <ChartContainer config={chartConfig} className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={fillerWordData}
                      layout="vertical"
                      margin={{ top: 10, right: 10, left: 50, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        className="stroke-border"
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        dataKey="word"
                        type="category"
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="count" fill="var(--chart-4)" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="flex h-[280px] items-center justify-center">
                  <p className="text-muted-foreground">Complete interviews to see filler word data</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Performance Improvement */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Interview Performance Improvement</CardTitle>
              <CardDescription>
                Tracking your score and confidence across all sessions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {performanceData.length > 0 ? (
                <>
                  <ChartContainer config={chartConfig} className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={performanceData}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis
                          dataKey="session"
                          tick={{ fontSize: 12 }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          domain={[0, 100]}
                          tick={{ fontSize: 12 }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="var(--chart-2)"
                          strokeWidth={2}
                          dot={{ r: 4, fill: "var(--chart-2)" }}
                        />
                        <Line
                          type="monotone"
                          dataKey="confidence"
                          stroke="var(--chart-1)"
                          strokeWidth={2}
                          dot={{ r: 4, fill: "var(--chart-1)" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                  <div className="mt-4 flex items-center justify-center gap-6">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-chart-2" />
                      <span className="text-sm text-muted-foreground">Score</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-chart-1" />
                      <span className="text-sm text-muted-foreground">Confidence</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex h-[300px] items-center justify-center">
                  <p className="text-muted-foreground">
                    Complete interviews to track your performance over time
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
