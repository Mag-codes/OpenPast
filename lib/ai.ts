import { openai } from 'ai/openai'
import { generateObject } from 'ai'
import { z } from 'zod'

const questionsSchema = z.object({
  questions: z.array(z.string())
})

export async function cleanExtractedText(rawText: string): Promise<string[]> {
  try {
    const result = await generateObject({
      model: openai('gpt-3.5-turbo'),
      schema: questionsSchema,
      prompt: `Extract only exam questions from this text. Remove university logos, lecturer names, headers, and metadata. Return questions as a JSON array of strings.

Text to process:
${rawText}`,
    })

    return result.object.questions
  } catch (error) {
    console.error('Error cleaning text with AI:', error)
    // Fallback: return the raw text split by common question indicators
    return rawText
      .split(/\n\d+\.|\nQuestion \d+|\nQ\d+/)
      .filter(q => q.trim().length > 10)
      .map(q => q.trim())
  }
}
