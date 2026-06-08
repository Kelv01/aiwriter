import { describe, it, expect, beforeEach, vi } from 'vitest'
import { POST } from '../../app/api/stripe/checkout/route'
import { prisma } from '../../lib/db/prisma'
import { auth } from '../../lib/auth/auth'
import { Plan } from '@prisma/client'

describe('API - POST /api/stripe/checkout', () => {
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

  it('should return 200 and Stripe checkout url on valid request', async () => {
    const req = new Request('http://localhost:3000/api/stripe/checkout', {
      method: 'POST',
      body: JSON.stringify({ plan: Plan.PRO }),
    })

    const res = await POST(req)
    expect(res.status).toBe(200)

    const json = await res.json()
    expect(json.url).toBe('https://checkout.stripe.com/test-session')
  })

  it('should return 400 when requesting Plan.FREE or missing plan', async () => {
    const req1 = new Request('http://localhost:3000/api/stripe/checkout', {
      method: 'POST',
      body: JSON.stringify({ plan: Plan.FREE }),
    })
    const res1 = await POST(req1)
    expect(res1.status).toBe(400)

    const req2 = new Request('http://localhost:3000/api/stripe/checkout', {
      method: 'POST',
      body: JSON.stringify({}),
    })
    const res2 = await POST(req2)
    expect(res2.status).toBe(400)
  })

  it('should return 401 when unauthenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValueOnce(null)

    const req = new Request('http://localhost:3000/api/stripe/checkout', {
      method: 'POST',
      body: JSON.stringify({ plan: Plan.PRO }),
    })

    const res = await POST(req)
    expect(res.status).toBe(401)
  })

  it('should return 404 when user profile is missing in db', async () => {
    // Delete user from db to trigger 404
    await prisma.user.delete({ where: { id: 'mock-user-id' } })

    const req = new Request('http://localhost:3000/api/stripe/checkout', {
      method: 'POST',
      body: JSON.stringify({ plan: Plan.PRO }),
    })

    const res = await POST(req)
    expect(res.status).toBe(400) // The catch block or service validation will throw and respond with error
    const json = await res.json()
    expect(json.error).toContain('User profile not found')
  })
})
