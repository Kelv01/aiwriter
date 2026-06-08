import { describe, it, expect, beforeEach } from 'vitest'
import { POST } from '../../app/api/stripe/webhook/route'
import { prisma } from '../../lib/db/prisma'
import { Plan, SubscriptionStatus } from '@prisma/client'

describe('API - POST /api/stripe/webhook', () => {
  beforeEach(async () => {
    (globalThis as any).mockHeaders = undefined
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_secret'
    process.env.STRIPE_PRICE_PRO = 'price_pro_test'

    // Create a user in the database
    await prisma.user.create({
      data: {
        id: 'user-stripe-123',
        email: 'webhook-user@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate: new Date(),
      },
    })
  })

  it('should return 400 if signature header is missing', async () => {
    const req = new Request('http://localhost:3000/api/stripe/webhook', {
      method: 'POST',
      body: JSON.stringify({ type: 'dummy' }),
    })

    const res = await POST(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('Webhook verification configurations missing.')
  })

  it('should successfully handle checkout.session.completed', async () => {
    const stripeEvent = {
      type: 'checkout.session.completed',
      data: {
        object: {
          client_reference_id: 'user-stripe-123',
          subscription: 'sub_stripe_123',
          customer: 'cus_stripe_123',
          metadata: {
            plan: 'PRO',
          },
        },
      },
    }

    const req = new Request('http://localhost:3000/api/stripe/webhook', {
      method: 'POST',
      headers: {
        'Stripe-Signature': 't=123,v1=abc',
      },
      body: JSON.stringify(stripeEvent),
    })

    ;(globalThis as any).mockHeaders = req.headers
    const res = await POST(req)
    expect(res.status).toBe(200)

    // Check database has been updated
    const user = await prisma.user.findUnique({ where: { id: 'user-stripe-123' } })
    expect(user?.plan).toBe(Plan.PRO)
    expect(user?.monthlyWords).toBe(100000) // PRO limit

    const sub = await prisma.subscription.findUnique({ where: { userId: 'user-stripe-123' } })
    expect(sub).toBeDefined()
    expect(sub?.providerSubscriptionId).toBe('sub_stripe_123')
    expect(sub?.status).toBe(SubscriptionStatus.ACTIVE)
  })

  it('should successfully handle customer.subscription.updated (past due status)', async () => {
    // 1. Pre-seed subscription in DB
    await prisma.subscription.create({
      data: {
        userId: 'user-stripe-123',
        provider: 'stripe',
        providerCustomerId: 'cus_stripe_123',
        providerSubscriptionId: 'sub_stripe_123',
        plan: Plan.PRO,
        status: SubscriptionStatus.ACTIVE,
      },
    })
    await prisma.user.update({
      where: { id: 'user-stripe-123' },
      data: { plan: Plan.PRO, monthlyWords: 100000 },
    })

    // 2. Fire webhook with past_due status
    const stripeEvent = {
      type: 'customer.subscription.updated',
      data: {
        object: {
          id: 'sub_stripe_123',
          status: 'past_due',
          items: {
            data: [
              {
                price: { id: 'price_pro_test' },
              },
            ],
          },
        },
      },
    }

    const req = new Request('http://localhost:3000/api/stripe/webhook', {
      method: 'POST',
      headers: {
        'Stripe-Signature': 't=123,v1=abc',
      },
      body: JSON.stringify(stripeEvent),
    })

    ;(globalThis as any).mockHeaders = req.headers
    const res = await POST(req)
    expect(res.status).toBe(200)

    // Check DB status updated to PAST_DUE
    const sub = await prisma.subscription.findUnique({ where: { userId: 'user-stripe-123' } })
    expect(sub?.status).toBe(SubscriptionStatus.PAST_DUE)
    expect(sub?.plan).toBe(Plan.PRO) // Still PRO tier
  })

  it('should downgrade user to FREE when subscription is deleted/canceled', async () => {
    // 1. Pre-seed subscription in DB
    await prisma.subscription.create({
      data: {
        userId: 'user-stripe-123',
        provider: 'stripe',
        providerCustomerId: 'cus_stripe_123',
        providerSubscriptionId: 'sub_stripe_123',
        plan: Plan.PRO,
        status: SubscriptionStatus.ACTIVE,
      },
    })
    await prisma.user.update({
      where: { id: 'user-stripe-123' },
      data: { plan: Plan.PRO, monthlyWords: 100000 },
    })

    // 2. Fire customer.subscription.deleted event
    const stripeEvent = {
      type: 'customer.subscription.deleted',
      data: {
        object: {
          id: 'sub_stripe_123',
        },
      },
    }

    const req = new Request('http://localhost:3000/api/stripe/webhook', {
      method: 'POST',
      headers: {
        'Stripe-Signature': 't=123,v1=abc',
      },
      body: JSON.stringify(stripeEvent),
    })

    ;(globalThis as any).mockHeaders = req.headers
    const res = await POST(req)
    expect(res.status).toBe(200)

    // Check DB updated
    const user = await prisma.user.findUnique({ where: { id: 'user-stripe-123' } })
    expect(user?.plan).toBe(Plan.FREE)
    expect(user?.monthlyWords).toBe(2000) // Reset to FREE limit

    const sub = await prisma.subscription.findUnique({ where: { userId: 'user-stripe-123' } })
    expect(sub?.status).toBe(SubscriptionStatus.CANCELED)
  })
})
