"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { ArrowRight, Mic, TrendingUp, Clock, Target } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { getInterviewHistory } from "@/lib/data"
import type { InterviewSession } from "@/lib/types"

const chartConfig = {
  confidence: {
    label: "Confidence",
    color: "var(--chart-1)",
  },
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ")
}

export default function DashboardPage() {
  const { data: session } = useSession()
  const [history, setHistory] = useState<InterviewSession[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  const userName = session?.user?.name || "User"

  useEffect(() => {
    async function fetchHistory() {
      const data = await getInterviewHistory()
      setHistory(data)
      setIsLoading(false)
    }
    fetchHistory()
  }, [])

  // Build chart data from history (reversed to show chronological order)
  const chartData = history
    .slice(0, 6)
    .reverse()
    .map((session, index) => ({
      session: `Session ${index + 1}`,
      confidence: session.confidenceLevel,
    }))

  const latestSession = history[0]
  const previousSession = history[1]
  const confidenceChange =
    latestSession && previousSession
      ? latestSession.confidenceLevel - previousSession.confidenceLevel
      : 0

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <p className="text-muted-foreground">Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="p-6 pt-16 lg:pt-6">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Welcome back, {userName}</h1>
          <p className="text-muted-foreground">
            {"You're making great progress. Keep practicing to improve your skills!"}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Target className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Confidence Score</p>
                  <p className="text-2xl font-bold text-foreground">
                    {latestSession?.confidenceLevel || 0}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-2/10">
                  <Mic className="h-6 w-6 text-chart-2" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Speaking Speed</p>
                  <p className="text-2xl font-bold text-foreground">
                    {latestSession?.speakingSpeed || 0} wpm
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-3/10">
                  <TrendingUp className="h-6 w-6 text-chart-3" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Improvement</p>
                  <p className="text-2xl font-bold text-foreground">
                    {confidenceChange >= 0 ? "+" : ""}
                    {confidenceChange}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-4/10">
                  <Clock className="h-6 w-6 text-chart-4" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Practice Time</p>
                  <p className="text-2xl font-bold text-foreground">
                    {history.reduce((acc, s) => acc + s.duration, 0)} min
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="space-y-6 lg:col-span-2">
            {/* Start Interview Card */}
            <Card className="overflow-hidden">
              <div className="relative bg-gradient-to-r from-primary/10 to-chart-2/10 p-6">
                <div className="relative z-10">
                  <h3 className="mb-2 text-lg font-semibold text-foreground">Ready to Practice?</h3>
                  <p className="mb-4 text-muted-foreground">
                    Start a mock interview session and improve your skills with AI feedback.
                  </p>
                  <Link href="/dashboard/interview">
                    <Button className="gap-2">
                      <Mic className="h-4 w-4" />
                      Start Mock Interview
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>

            {/* Confidence Trend Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Confidence Score Trend</CardTitle>
                <CardDescription>Your confidence level over recent sessions</CardDescription>
              </CardHeader>
              <CardContent>
                {chartData.length > 0 ? (
                  <ChartContainer config={chartConfig} className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={chartData}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="fillConfidence" x1="0" y1="0" x2="0" y2="1">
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
                          fill="url(#fillConfidence)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                ) : (
                  <div className="flex h-[250px] items-center justify-center">
                    <p className="text-muted-foreground">
                      Complete your first interview to see your progress
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Analytics Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Analytics Summary</CardTitle>
                <CardDescription>Your recent performance metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Filler Words</span>
                  <span className="font-medium text-foreground">
                    {latestSession?.fillerWordCount || 0} detected
                  </span>
                </div>
                <div className="h-2 rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-chart-4"
                    style={{
                      width: `${Math.min(100, (latestSession?.fillerWordCount || 0) * 3)}%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Sessions Completed</span>
                  <span className="font-medium text-foreground">{history.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Questions Answered</span>
                  <span className="font-medium text-foreground">
                    {history.reduce((acc, s) => acc + s.questionsAnswered, 0)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Interview History */}
            <Card>
              <CardHeader>
                <CardTitle>Interview History</CardTitle>
                <CardDescription>Your recent practice sessions</CardDescription>
              </CardHeader>
              <CardContent>
                {history.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Score</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {history.slice(0, 5).map((session) => (
                        <TableRow key={session.id}>
                          <TableCell className="text-muted-foreground">
                            {new Date(session.date).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </TableCell>
                          <TableCell className="text-right">
                            <span
                              className={cn(
                                "font-medium",
                                session.score >= 70
                                  ? "text-chart-2"
                                  : session.score >= 50
                                    ? "text-chart-3"
                                    : "text-chart-4"
                              )}
                            >
                              {session.score}%
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-center text-sm text-muted-foreground py-4">
                    No sessions yet. Start your first interview!
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
