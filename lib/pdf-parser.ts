import { extractText } from "unpdf"

export async function extractTextFromPdf(buffer: ArrayBuffer): Promise<string> {
  const { text } = await extractText(buffer, { mergePages: true })
  return text
}
