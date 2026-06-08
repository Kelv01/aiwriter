import { describe, it, expect } from 'vitest'
import { prisma } from '../../lib/db/prisma'
import { humanizeText } from '../../lib/ai/humanizer'
import { createTransformation } from '../../lib/db/transformation-service'
import { updateUsage, getUsage } from '../../lib/db/usage-service'
import { Plan, Tone, Level } from '@prisma/client'
import { countWords } from '../../lib/utils'

describe('Integration - Humanizer Flow', () => {
  it('should call Gemini, store transformation, and update usage metrics', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'humanizer-integration@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate: new Date(),
      },
    })

    const textToHumanize = 'The quick brown fox jumps over the lazy dog.'
    const words = countWords(textToHumanize)
    expect(words).toBe(9)

    // 1. Call the humanization layer (Gemini mock triggers)
    const resultText = await humanizeText(textToHumanize, Tone.CASUAL, Level.MEDIUM)
    expect(resultText).toBe('This is a humanized text response from Gemini.')

    // 2. Save transformation log in database
    const trans = await createTransformation({
      userId: user.id,
      originalText: textToHumanize,
      humanizedText: resultText,
      tone: Tone.CASUAL,
      level: Level.MEDIUM,
      wordsUsed: words,
    })
    expect(trans.id).toBeDefined()

    // 3. Update usage counters
    await updateUsage(user.id, words)

    // 4. Verify DB state updates correctly
    const usage = await getUsage(user.id)
    expect(usage.wordsUsed).toBe(9)

    const userTransformations = await prisma.transformation.findMany({
      where: { userId: user.id },
    })
    expect(userTransformations.length).toBe(1)
    expect(userTransformations[0].wordsUsed).toBe(9)
  })
})
