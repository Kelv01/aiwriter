import { describe, it, expect, beforeEach, vi } from 'vitest'
import { GET } from '../../app/api/user/usage/route'
import { prisma } from '../../lib/db/prisma'
import { auth } from '../../lib/auth/auth'
import { Plan } from '@prisma/client'

describe('API - GET /api/user/usage', () => {
  beforeEach(async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: {
        id: 'mock-user-id',
        email: 'mock-user@example.com',
        plan: Plan.FREE,
      },
    } as any)
  })

  it('should return usage data correctly', async () => {
    const resetDate = new Date()
    resetDate.setDate(resetDate.getDate() + 15) // Reset date is in 15 days

    await prisma.user.create({
      data: {
        id: 'mock-user-id',
        email: 'mock-user@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate,
      },
    })

    // Seed usage in db
    await prisma.usage.create({
      data: {
        userId: 'mock-user-id',
        wordsUsed: 350,
        currentMonth: new Date().getMonth() + 1,
        currentYear: new Date().getFullYear(),
      },
    })

    const req = new Request('http://localhost:3000/api/user/usage')
    const res = await GET(req)
    expect(res.status).toBe(200)

    const json = await res.json()
    expect(json.plan).toBe(Plan.FREE)
    expect(json.wordsUsed).toBe(350)
    expect(json.monthlyWords).toBe(2000)
    expect(json.remainingWords).toBe(1650)
    expect(new Date(json.resetDate).getTime()).toBeCloseTo(resetDate.getTime(), -3) // Allow small timing variance
  })

  it('should trigger automatic usage reset if reset date is past', async () => {
    const pastResetDate = new Date()
    pastResetDate.setDate(pastResetDate.getDate() - 1) // Reset was yesterday

    await prisma.user.create({
      data: {
        id: 'mock-user-id',
        email: 'mock-user@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate: pastResetDate,
      },
    })

    // Seed usage with non-zero consumed words
    await prisma.usage.create({
      data: {
        userId: 'mock-user-id',
        wordsUsed: 800,
        currentMonth: new Date().getMonth() + 1,
        currentYear: new Date().getFullYear(),
      },
    })

    const req = new Request('http://localhost:3000/api/user/usage')
    const res = await GET(req)
    expect(res.status).toBe(200)

    const json = await res.json()
    expect(json.wordsUsed).toBe(0) // Has been reset
    expect(json.remainingWords).toBe(2000) // All credits back

    const newResetDate = new Date(json.resetDate)
    expect(newResetDate.getTime()).toBeGreaterThan(pastResetDate.getTime())

    // Verify in DB that it is permanently updated
    const dbUsage = await prisma.usage.findFirst({ where: { userId: 'mock-user-id' } })
    expect(dbUsage?.wordsUsed).toBe(0)
  })
})
