import { describe, it, expect, beforeEach, vi } from 'vitest'
import { POST } from '../../app/api/humanize/route'
import { prisma } from '../../lib/db/prisma'
import { auth } from '../../lib/auth/auth'
import { Plan, Tone, Level } from '@prisma/client'

describe('API - POST /api/humanize', () => {
  beforeEach(async () => {
    // Re-mock getSession default return
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: {
        id: 'mock-user-id',
        email: 'mock-user@example.com',
        plan: Plan.FREE,
      },
    } as any)

    // Insert user into database matching session id
    await prisma.user.create({
      data: {
        id: 'mock-user-id',
        email: 'mock-user@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate: new Date(),
      },
    })
  })

  it('should return 200 on valid humanize request and update DB', async () => {
    const req = new Request('http://localhost:3000/api/humanize', {
      method: 'POST',
      body: JSON.stringify({
        text: 'The quick brown fox jumps over the lazy dog.',
        tone: Tone. CASUAL,
        level: Level.MEDIUM,
      }),
    })

    const res = await POST(req)
    expect(res.status).toBe(200)

    const json = await res.json()
    expect(json.success).toBe(true)
    expect(json.humanizedText).toBe('This is a humanized text response from Gemini.')
    expect(json.wordsUsed).toBe(9)
    expect(json.remainingWords).toBe(1991)

    // Check transformation in database
    const trans = await prisma.transformation.findFirst({
      where: { userId: 'mock-user-id' },
    })
    expect(trans).toBeDefined()
    expect(trans?.originalText).toBe('The quick brown fox jumps over the lazy dog.')
  })

  it('should return 401 for unauthenticated requests', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValueOnce(null)

    const req = new Request('http://localhost:3000/api/humanize', {
      method: 'POST',
      body: JSON.stringify({
        text: 'Hello world',
        tone: Tone. CASUAL,
        level: Level.MEDIUM,
      }),
    })

    const res = await POST(req)
    expect(res.status).toBe(401)
    const json = await res.json()
    expect(json.error).toBe('Unauthorized. Please log in.')
  })

  it('should return 400 for empty or invalid inputs', async () => {
    const req = new Request('http://localhost:3000/api/humanize', {
      method: 'POST',
      body: JSON.stringify({
        text: '',
        tone: Tone. CASUAL,
        level: Level.MEDIUM,
      }),
    })

    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('should return 400 if word count exceeds plan limits', async () => {
    // 1001 words exceeds FREE plan limit (1000)
    const text = 'word '.repeat(1001)

    const req = new Request('http://localhost:3000/api/humanize', {
      method: 'POST',
      body: JSON.stringify({
        text,
        tone: Tone. CASUAL,
        level: Level.MEDIUM,
      }),
    })

    const res = await POST(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toContain('Your plan limits single requests')
  })

  it('should return 403 if user does not have enough monthly credits', async () => {
    // Update usage record to use up credits
    const usage = await prisma.usage.create({
      data: {
        userId: 'mock-user-id',
        wordsUsed: 1995,
        currentMonth: new Date().getMonth() + 1,
        currentYear: new Date().getFullYear(),
      },
    })

    const req = new Request('http://localhost:3000/api/humanize', {
      method: 'POST',
      body: JSON.stringify({
        // 10 words exceeds remaining 5 words
        text: 'one two three four five six seven eight nine ten',
        tone: Tone. CASUAL,
        level: Level.MEDIUM,
      }),
    })

    const res = await POST(req)
    expect(res.status).toBe(403)
    const json = await res.json()
    expect(json.error).toContain('Insufficient word credits')
  })

  it('should return 429 when rate limit is exceeded', async () => {
    // Free plan allows max 5 requests per minute. Let's insert 5 transformations
    const now = new Date()
    for (let i = 0; i < 5; i++) {
      await prisma.transformation.create({
        data: {
          userId: 'mock-user-id',
          originalText: 'Test',
          humanizedText: 'Test',
          tone: Tone.CASUAL,
          level: Level.MEDIUM,
          wordsUsed: 1,
          createdAt: now,
        },
      })
    }

    const req = new Request('http://localhost:3000/api/humanize', {
      method: 'POST',
      body: JSON.stringify({
        text: 'Hello world',
        tone: Tone. CASUAL,
        level: Level.MEDIUM,
      }),
    })

    const res = await POST(req)
    expect(res.status).toBe(429)
    const json = await res.json()
    expect(json.error).toContain('Too many requests')
  })
})
