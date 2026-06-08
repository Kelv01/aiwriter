import { describe, it, expect } from 'vitest'
import { getUsage, updateUsage, resetUsage } from '../../lib/db/usage-service'
import { prisma } from '../../lib/db/prisma'
import { Plan } from '@prisma/client'

describe('Usage Service', () => {
  it('should auto-create usage record with 0 words for a new user', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'usage-new@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate: new Date(),
      },
    })

    const usage = await getUsage(user.id)
    expect(usage).toBeDefined()
    expect(usage.wordsUsed).toBe(0)
    expect(usage.userId).toBe(user.id)
  })

  it('should fetch the existing usage record for an existing user', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'usage-existing@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate: new Date(),
      },
    })

    const now = new Date()
    const currentMonth = now.getMonth() + 1
    const currentYear = now.getFullYear()

    await prisma.usage.create({
      data: {
        userId: user.id,
        wordsUsed: 500,
        currentMonth,
        currentYear,
      },
    })

    const usage = await getUsage(user.id)
    expect(usage.wordsUsed).toBe(500)
  })

  it('should increment usage correctly via updateUsage()', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'usage-update@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate: new Date(),
      },
    })

    await updateUsage(user.id, 300)
    let usage = await getUsage(user.id)
    expect(usage.wordsUsed).toBe(300)

    await updateUsage(user.id, 200)
    usage = await getUsage(user.id)
    expect(usage.wordsUsed).toBe(500)
  })

  it('should reset wordsUsed to 0 via resetUsage()', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'usage-reset@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate: new Date(),
      },
    })

    await updateUsage(user.id, 1000)
    let usage = await getUsage(user.id)
    expect(usage.wordsUsed).toBe(1000)

    await resetUsage(user.id)
    usage = await getUsage(user.id)
    expect(usage.wordsUsed).toBe(0)
  })
})
