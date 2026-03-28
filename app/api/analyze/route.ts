import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { GoogleGenerativeAI } from '@google/generative-ai'

type AnalyzePayload = {
  question: string
  answer: string
}

export const POST = auth(async (req) => {
  const body = (await req.json()) as AnalyzePayload
  const { question, answer } = body
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return new NextResponse('Gemini API key not configured', { status: 500 })
  }
  
  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' })
  
  const prompt = `Analyze the interview answer for the following question. 
  
  IMPORTANT: Return ONLY a valid JSON object with these keys: 
  - score (number 0-100)
  - sentiment (string: "Positive", "Neutral", "Negative")
  - speakingSpeed (number: approx words per minute)
  - fillerWordCount (number)
  - suggestions (array of strings)
  
  Do not include any other text.`

  try {
    const result = await model.generateContent(`${prompt}\nQuestion: ${question}\nAnswer: ${answer}`)
    const responseText = await result.response.text()
    
    // Clean potential markdown code blocks
    const cleanedText = responseText.replace(/```json|```/g, "").trim()
    const analysis = JSON.parse(cleanedText)
    
    return NextResponse.json(analysis)
  } catch (error: any) {
    console.error("Gemini Analysis Error:", error)
    // fallback or return error
    return NextResponse.json({ 
      score: 50, 
      sentiment: "Neutral", 
      speakingSpeed: 140, 
      fillerWordCount: 0, 
      suggestions: ["Could not parse AI analysis. Try again."],
      error: error.message 
    }, { status: 200 }) // Return 200 with fallback to avoid crashing frontend
  }
})
