import { ai } from "./gemini"
import { getSystemPrompt } from "./prompts"
import { Tone, Level } from "@prisma/client"

export async function humanizeText(
  text: string,
  tone: Tone,
  level: Level
): Promise<string> {
  if (!text || text.trim().length === 0) {
    throw new Error("Text content cannot be empty.")
  }

  const systemInstruction = getSystemPrompt(tone, level)
  let attempts = 0
  const maxAttempts = 3
  let delay = 1000

  while (attempts < maxAttempts) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: text,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      })

      const outputText = response.text
      if (!outputText) {
        throw new Error("Gemini returned an empty response.")
      }

      return outputText.trim()
    } catch (error: any) {
      attempts++
      console.error(`Gemini call attempt ${attempts} failed:`, error.message || error)
      if (attempts >= maxAttempts) {
        throw new Error(`Failed to humanize text: ${error.message || "Unknown AI engine error"}`)
      }
      await new Promise((resolve) => setTimeout(resolve, delay))
      delay *= 2
    }
  }

  throw new Error("Failed to humanize text: Max attempts exceeded.")
}
