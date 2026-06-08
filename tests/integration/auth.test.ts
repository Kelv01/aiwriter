import { describe, it, expect } from 'vitest'
import { prisma } from '../../lib/db/prisma'
import { createUser } from '../../lib/db/user-service'
import { Plan } from '@prisma/client'

describe('Integration - Authentication Flow', () => {
  it('should create user, link credentials/account, and generate session records', async () => {
    // 1. Create a user via user-service
    const user = await createUser({
      email: 'auth-integration@example.com',
      name: 'Auth Integration',
      plan: Plan.FREE,
    })

    expect(user).toBeDefined()
    expect(user.email).toBe('auth-integration@example.com')
    expect(user.plan).toBe(Plan.FREE)
    expect(user.monthlyWords).toBe(2000)

    // 2. Create account (simulating Better Auth linking an OAuth account)
    const account = await prisma.account.create({
      data: {
        userId: user.id,
        accountId: 'oauth-google-id-123',
        providerId: 'google',
      },
    })
    expect(account).toBeDefined()
    expect(account.userId).toBe(user.id)
    expect(account.providerId).toBe('google')

    // 3. Create session record
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        token: 'session-token-abc-123',
        expiresAt: new Date(Date.now() + 3600 * 1000), // 1 hour
      },
    })
    expect(session).toBeDefined()
    expect(session.userId).toBe(user.id)

    // Verify database relations loaded correctly
    const userWithSessions = await prisma.user.findUnique({
      where: { id: user.id },
      include: { sessions: true, accounts: true },
    })

    expect(userWithSessions?.sessions.length).toBe(1)
    expect(userWithSessions?.accounts.length).toBe(1)
  })
})
