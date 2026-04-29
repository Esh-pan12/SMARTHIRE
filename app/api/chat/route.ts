import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { GoogleGenerativeAI } from '@google/generative-ai'

type ChatMessage = {
  role: 'user' | 'model'
  parts: { text: string }[]
}

type ChatPayload = {
  messages: ChatMessage[]
}

export const POST = auth(async (req) => {
  const body = await req.json()
  const { messages } = body as ChatPayload
  const apiKey = process.env.GEMINI_API_KEY
  
  if (!apiKey) {
    return new NextResponse('Gemini API key not configured', { status: 500 })
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  
  // Use systemInstruction for 1.5 models for better persona adherence
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-1.5-flash-latest',
    systemInstruction: `You are a professional Career Assistant and Interview Coach for the SmartHire platform. 
    Your goal is to help users with interview preparation, resume improvement, career guidance, and motivation.
    Keep your responses concise, professional, and encouraging. 
    If the user asks about something unrelated, politely steer them back to professional development.`
  })

  try {
    // Extract history and latest message
    const history = messages.slice(0, -1)
    const latestMessage = messages[messages.length - 1].parts[0].text

    const chat = model.startChat({
      history: history,
      generationConfig: {
        maxOutputTokens: 500,
      },
    })

    const result = await chat.sendMessage(latestMessage)
    const response = await result.response
    const text = response.text()

    return NextResponse.json({ text })
  } catch (error: any) {
    console.error("Gemini Chat Error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
})
