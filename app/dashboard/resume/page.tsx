"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Upload, FileText, X, CheckCircle2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function ResumePage() {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isUploaded, setIsUploaded] = useState(false)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile?.type === "application/pdf") {
      setFile(droppedFile)
    }
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile?.type === "application/pdf") {
      setFile(selectedFile)
    }
  }

  const handleUpload = async () => {
    if (!file) return
    setIsUploading(true)
    
    try {
      const formData = new FormData()
      formData.append("file", file)
      
      const res = await fetch("/api/resume", {
        method: "POST",
        body: formData,
      })
      
      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || "Upload failed")
      }
      
      const data = await res.json()
      if (data.text) {
        sessionStorage.setItem("resumeText", data.text)
        setIsUploaded(true)
      }
    } catch (error: any) {
      console.error("Upload error:", error)
      alert(`Error: ${error.message}`)
    } finally {
      setIsUploading(false)
    }
  }

  const handleGenerateQuestions = () => {
    router.push("/dashboard/interview")
  }

  const removeFile = () => {
    setFile(null)
    setIsUploaded(false)
  }

  return (
    <div className="p-6 pt-16 lg:pt-6">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Resume Upload</h1>
          <p className="text-muted-foreground">
            Upload your resume to get personalized interview questions tailored to your experience.
          </p>
        </div>

        {/* Upload Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Upload Your Resume</CardTitle>
            <CardDescription>
              Drag and drop your PDF resume or click to browse
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!file ? (
              <label
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 transition-colors ${
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-secondary/50"
                }`}
              >
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <p className="mt-4 text-center font-medium text-foreground">
                  Drop your resume here or click to upload
                </p>
                <p className="mt-1 text-sm text-muted-foreground">PDF files only, max 5MB</p>
              </label>
            ) : (
              <div className="rounded-lg border border-border bg-secondary/30 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <FileText className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{file.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isUploaded && (
                      <div className="flex items-center gap-1 text-sm text-chart-2">
                        <CheckCircle2 className="h-4 w-4" />
                        Uploaded
                      </div>
                    )}
                    <button
                      onClick={removeFile}
                      className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        {file && (
          <div className="flex flex-col gap-4 sm:flex-row">
            {!isUploaded ? (
              <Button onClick={handleUpload} disabled={isUploading} className="flex-1">
                {isUploading ? "Uploading..." : "Upload Resume"}
              </Button>
            ) : (
              <Button onClick={handleGenerateQuestions} className="flex-1 gap-2">
                <Sparkles className="h-4 w-4" />
                Generate Interview Questions
              </Button>
            )}
          </div>
        )}

        {/* Tips Card */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-lg">Tips for Best Results</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                Use a well-formatted PDF with clear sections (Experience, Education, Skills)
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                Include specific achievements and quantifiable results
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                List relevant technical skills and certifications
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                Keep your resume updated with your most recent experience
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
