import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { GoogleGenerativeAI } from '@google/generative-ai'

type GeneratePayload = {
  resumeText: string
}

export const POST = auth(async (req) => {
  const body = (await req.json()) as GeneratePayload
  const { resumeText } = body
  console.log("GenerateQuestions API - Request received", { resumeTextLength: resumeText?.length })
  
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    console.error("GenerateQuestions API - Missing GEMINI_API_KEY")
    return new NextResponse('Gemini API key not configured', { status: 500 })
  }
  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' })
  const prompt = `You are a professional technical interviewer. Based on the following resume text, generate 5 concise, high-quality interview questions.
  
  IMPORTANT: Your response must be a valid JSON array of strings ONLY. No markdown, no code blocks, no other text.
  
  FORMAT: ["Question 1", "Question 2", "Question 3", "Question 4", "Question 5"]`
  
  try {
    const result = await model.generateContent(`${prompt}\n\nResume Text:\n${resumeText}`)
    const responseText = await result.response.text()
    
    // Clean potential markdown code blocks
    const cleanedText = responseText.replace(/```json|```/g, "").trim()
    
    let questions: string[] = []
    try {
      questions = JSON.parse(cleanedText)
    } catch (error) {
      console.error("Failed to parse Gemini JSON:", cleanedText)
      // fallback: split by lines and clean
      questions = cleanedText
        .split(/\n/)
        .map(q => q.replace(/^\d+\.\s*/, "").trim())
        .filter(q => q.length > 5)
        .slice(0, 5)
    }
    
    console.log("GenerateQuestions API - Success", { questionsCount: questions.length })
    return NextResponse.json({ 
      questions: questions.map(q => ({
        question: q,
        category: "Technical" as const
      }))
    })
  } catch (error: any) {
    console.error("GenerateQuestions API - Gemini Error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
})
