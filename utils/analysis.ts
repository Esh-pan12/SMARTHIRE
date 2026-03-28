export function countFillerWords(text: string, fillerWords: string[] = []): number {
  const words = text.toLowerCase().split(/\s+/)
  return words.filter(w => fillerWords.includes(w)).length
}

export function calculateConfidenceScore(text: string): number {
  const wordCount = text.split(/\s+/).filter(Boolean).length
  const fillerCount = countFillerWords(text, ['um', 'uh', 'like', 'actually', 'basically', 'so', 'you know', 'i mean', 'sort of', 'kind of'])
  const fillerRatio = wordCount > 0 ? fillerCount / wordCount : 0
  return Math.max(0, Math.min(100, Math.round(100 - fillerRatio * 500 + Math.random() * 10)))
}

export function detectSentiment(text: string): 'Positive' | 'Neutral' | 'Negative' {
  const positive = ['excited', 'passionate', 'love', 'great', 'excellent', 'achieved', 'success', 'proud', 'happy', 'enjoy']
  const negative = ['hate', 'dislike', 'failed', 'bad', 'terrible', 'awful', 'worst', 'never']
  const lower = text.toLowerCase()
  const hasPos = positive.some(p => lower.includes(p))
  const hasNeg = negative.some(n => lower.includes(n))
  if (hasPos && !hasNeg) return 'Positive'
  if (hasNeg && !hasPos) return 'Negative'
  return 'Neutral'
}

export function generateSuggestions(metrics: { fillerWords: number; wordCount: number; sentiment: string }): string[] {
  const suggestions: string[] = []
  if (metrics.fillerWords > 3) suggestions.push('Reduce filler words and pause between sentences.')
  if (metrics.wordCount < 30) suggestions.push('Provide more detailed answers with examples.')
  if (metrics.wordCount > 200) suggestions.push('Be more concise while keeping key points.')
  if (metrics.sentiment !== 'Positive') suggestions.push('Use more positive language to convey enthusiasm.')
  if (suggestions.length === 0) suggestions.push('Great response! Keep practicing.')
  return suggestions
}

export interface SessionStats {
  avgScore: number
  avgConfidence: number
  avgFillerWords: number
  avgSpeakingSpeed: number
}

export function aggregateSessionStats(sessions: any[]): SessionStats {
  const total = sessions.length || 1
  const sum = sessions.reduce((acc, s) => {
    acc.score += s.score ?? 0
    acc.confidence += s.confidenceLevel ?? 0
    acc.filler += s.fillerWordCount ?? 0
    acc.speed += s.speakingSpeed ?? 0
    return acc
  }, { score: 0, confidence: 0, filler: 0, speed: 0 })
  return {
    avgScore: Math.round(sum.score / total),
    avgConfidence: Math.round(sum.confidence / total),
    avgFillerWords: Math.round(sum.filler / total),
    avgSpeakingSpeed: Math.round(sum.speed / total),
  }
}
