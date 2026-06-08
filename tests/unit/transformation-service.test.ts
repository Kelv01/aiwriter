import { describe, it, expect } from 'vitest'
import { createTransformation, getTransformations } from '../../lib/db/transformation-service'
import { prisma } from '../../lib/db/prisma'
import { Plan, Tone, Level } from '@prisma/client'

describe('Transformation Service', () => {
  it('should successfully create a transformation log', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'trans-create@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate: new Date(),
      },
    })

    const trans = await createTransformation({
      userId: user.id,
      originalText: 'Original text here',
      humanizedText: 'Humanized text here',
      tone: Tone.CASUAL,
      level: Level.LIGHT,
      wordsUsed: 3,
    })

    expect(trans).toBeDefined()
    expect(trans.originalText).toBe('Original text here')
    expect(trans.humanizedText).toBe('Humanized text here')
    expect(trans.tone).toBe(Tone.CASUAL)
    expect(trans.level).toBe(Level.LIGHT)
    expect(trans.wordsUsed).toBe(3)
  })

  it('should fail to create a transformation with a missing user', async () => {
    await expect(
      createTransformation({
        userId: 'non-existent-user-id',
        originalText: 'Text',
        humanizedText: 'Text',
        tone: Tone. CASUAL,
        level: Level.LIGHT,
        wordsUsed: 1,
      })
    ).rejects.toThrow()
  })

  it('should query transformations with pagination, search, and filters', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'trans-query@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate: new Date(),
      },
    })

    // Create 3 dummy transformations
    await createTransformation({
      userId: user.id,
      originalText: 'First apple article',
      humanizedText: 'First humanized apple',
      tone: Tone.CASUAL,
      level: Level.LIGHT,
      wordsUsed: 3,
    })

    await createTransformation({
      userId: user.id,
      originalText: 'Second banana story',
      humanizedText: 'Second humanized banana',
      tone: Tone.PROFESSIONAL,
      level: Level.MEDIUM,
      wordsUsed: 3,
    })

    await createTransformation({
      userId: user.id,
      originalText: 'Third apple story',
      humanizedText: 'Third humanized apple',
      tone: Tone.CASUAL,
      level: Level.HEAVY,
      wordsUsed: 3,
    })

    // Test default pagination and sorting (newest first)
    const result1 = await getTransformations(user.id)
    expect(result1.total).toBe(3)
    expect(result1.transformations.length).toBe(3)
    expect(result1.transformations[0].originalText).toBe('Third apple story')

    // Test tone filter
    const result2 = await getTransformations(user.id, { tone: Tone.PROFESSIONAL })
    expect(result2.total).toBe(1)
    expect(result2.transformations[0].originalText).toBe('Second banana story')

    // Test level filter
    const result3 = await getTransformations(user.id, { level: Level.HEAVY })
    expect(result3.total).toBe(1)
    expect(result3.transformations[0].originalText).toBe('Third apple story')

    // Test text query search (case-insensitive)
    const result4 = await getTransformations(user.id, { query: 'apple' })
    expect(result4.total).toBe(2)

    // Test pagination limit
    const result5 = await getTransformations(user.id, { limit: 2, page: 1 })
    expect(result5.transformations.length).toBe(2)
    expect(result5.total).toBe(3)
  })
})
