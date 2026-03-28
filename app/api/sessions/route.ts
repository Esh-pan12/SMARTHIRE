import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

type SessionPayload = {
  date: string
  score: number
  confidenceLevel: number
  duration: number
  questionsAnswered: number
  fillerWordCount: number
  speakingSpeed: number
}

export const GET = auth(async (req) => {
  const userId = req.auth?.user?.id
  if (!userId) {
    return new NextResponse('Unauthorized', { status: 401 })
  }
  const sessions = await prisma.interviewSession.findMany({
    where: { userId },
    orderBy: { date: 'desc' },
  })
  return NextResponse.json(sessions)
})

export const POST = auth(async (req) => {
  const userId = req.auth?.user?.id
  if (!userId) {
    return new NextResponse('Unauthorized', { status: 401 })
  }
  const payload: SessionPayload = await req.json()
  const newSession = await prisma.interviewSession.create({
    data: {
      ...payload,
      userId,
    },
  })
  return NextResponse.json(newSession, { status: 201 })
})
