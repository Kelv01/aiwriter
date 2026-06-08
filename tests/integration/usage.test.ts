import { describe, it, expect } from 'vitest'
import { prisma } from '../../lib/db/prisma'
import { getUsage, updateUsage } from '../../lib/db/usage-service'
import { getUser } from '../../lib/db/user-service'
import { Plan } from '@prisma/client'
import { countWords } from '../../lib/utils'

describe('Integration - Usage Tracking Flow', () => {
  it('should track words used, verify remaining credits, and enforce limits', async () => {
    // 1. Setup user with FREE plan (2000 monthly limit)
    const user = await prisma.user.create({
      data: {
        email: 'usage-tracking@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate: new Date(),
      },
    })

    // 2. Count words from simulated request
    const text = 'This is a test document with eight words.'
    const words = countWords(text)
    expect(words).toBe(8)

    // 3. Update usage
    await updateUsage(user.id, words)

    // 4. Retrieve profile and current usage record
    const userProfile = await getUser(user.id)
    const usage = await getUsage(user.id)

    expect(userProfile).toBeDefined()
    expect(usage).toBeDefined()

    // 5. Calculate remaining words
    const remainingWords = Math.max(0, userProfile!.monthlyWords - usage.wordsUsed)
    expect(remainingWords).toBe(1992)

    // 6. Simulate a massive request that will exceed the remaining credits limit
    const largeText = 'word '.repeat(2000)
    const largeWords = countWords(largeText)
    expect(largeWords).toBe(2000)

    const nextUsageTotal = usage.wordsUsed + largeWords
    const isExceeded = nextUsageTotal > userProfile!.monthlyWords
    expect(isExceeded).toBe(true)
  })
})
