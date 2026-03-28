import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { extractTextFromPdf } from "@/lib/pdf-parser"

export const POST = auth(async (req) => {
  const userId = req.auth?.user?.id
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized - Please log in again" }, { status: 401 })
  }

  try {
    const formData = await req.formData()
    const file = formData.get("file") as File
    
    if (!file) {
      return NextResponse.json({ error: "No file found in upload" }, { status: 400 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const textContent = await extractTextFromPdf(arrayBuffer)

    // Save to database
    const upload = await prisma.resumeUpload.create({
      data: {
        userId,
        fileName: file.name,
        textContent,
      },
    })

    return NextResponse.json({
      message: "Resume uploaded and parsed successfully",
      id: upload.id,
      text: textContent,
    })
  } catch (error: any) {
    console.error("Resume parsing error:", error)
    return NextResponse.json(
      { error: `Parsing failed: ${error.message || "Unknown error"}` },
      { status: 500 }
    )
  }
})
