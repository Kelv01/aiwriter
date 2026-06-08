import { describe, it, expect, beforeEach, vi } from 'vitest'
import { GET } from '../../app/api/history/route'
import { prisma } from '../../lib/db/prisma'
import { auth } from '../../lib/auth/auth'
import { Plan, Tone, Level } from '@prisma/client'

describe('API - GET /api/history', () => {
  beforeEach(async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: {
        id: 'mock-user-id',
        email: 'mock-user@example.com',
        plan: Plan.FREE,
      },
    } as any)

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

  it('should return empty list when user has no history', async () => {
    const req = new Request('http://localhost:3000/api/history')
    const res = await GET(req)
    expect(res.status).toBe(200)

    const json = await res.json()
    expect(json.transformations).toEqual([])
    expect(json.pagination.total).toBe(0)
  })

  it('should return list of transformations with pagination metadata', async () => {
    // Insert 12 transformations
    for (let i = 1; i <= 12; i++) {
      await prisma.transformation.create({
        data: {
          userId: 'mock-user-id',
          originalText: `Original ${i}`,
          humanizedText: `Humanized ${i}`,
          tone: Tone.CASUAL,
          level: Level.MEDIUM,
          wordsUsed: 2,
        },
      })
    }

    const req = new Request('http://localhost:3000/api/history?page=2&limit=5')
    const res = await GET(req)
    expect(res.status).toBe(200)

    const json = await res.json()
    expect(json.transformations.length).toBe(5)
    expect(json.pagination.total).toBe(12)
    expect(json.pagination.page).toBe(2)
    expect(json.pagination.limit).toBe(5)
    expect(json.pagination.pages).toBe(3)
  })

  it('should filter transformations by query search, tone, and level', async () => {
    await prisma.transformation.create({
      data: {
        userId: 'mock-user-id',
        originalText: 'Delicious apple story',
        humanizedText: 'Sweet apple',
        tone: Tone.PROFESSIONAL,
        level: Level.HEAVY,
        wordsUsed: 3,
      },
    })

    await prisma.transformation.create({
      data: {
        userId: 'mock-user-id',
        originalText: 'Yellow banana guide',
        humanizedText: 'Ripe banana',
        tone: Tone.CASUAL,
        level: Level.LIGHT,
        wordsUsed: 3,
      },
    })

    // Filter by query
    const req1 = new Request('http://localhost:3000/api/history?query=apple')
    const res1 = await GET(req1)
    const json1 = await res1.json()
    expect(json1.transformations.length).toBe(1)
    expect(json1.transformations[0].originalText).toBe('Delicious apple story')

    // Filter by Tone
    const req2 = new Request('http://localhost:3000/api/history?tone=CASUAL')
    const res2 = await GET(req2)
    const json2 = await res2.json()
    expect(json2.transformations.length).toBe(1)
    expect(json2.transformations[0].originalText).toBe('Yellow banana guide')

    // Filter by Level
    const req3 = new Request('http://localhost:3000/api/history?level=HEAVY')
    const res3 = await GET(req3)
    const json3 = await res3.json()
    expect(json3.transformations.length).toBe(1)
    expect(json3.transformations[0].originalText).toBe('Delicious apple story')
  })

  it('should return 401 if request is unauthenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValueOnce(null)

    const req = new Request('http://localhost:3000/api/history')
    const res = await GET(req)
    expect(res.status).toBe(401)
  })
})
