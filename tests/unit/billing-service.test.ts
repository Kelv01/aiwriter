import { describe, it, expect } from 'vitest'
import { createCheckoutSession, cancelSubscription } from '../../lib/stripe/billing-service'
import { prisma } from '../../lib/db/prisma'
import { Plan } from '@prisma/client'

describe('Billing Service', () => {
  it('should generate Stripe checkout URL for a valid user and plan', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'billing-test@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate: new Date(),
      },
    })

    const url = await createCheckoutSession(user.id, Plan.PRO)
    expect(url).toBe('https://checkout.stripe.com/test-session')
  })

  it('should throw error when choosing Plan.FREE', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'billing-free@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate: new Date(),
      },
    })

    await expect(createCheckoutSession(user.id, Plan.FREE)).rejects.toThrow('Invalid plan selection.')
  })

  it('should throw error when user does not exist', async () => {
    await expect(createCheckoutSession('non-existent-user-id', Plan.PRO)).rejects.toThrow('User profile not found.')
  })

  it('should cancel subscription successfully via stripe API', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'billing-cancel@example.com',
        plan: Plan.PRO,
        monthlyWords: 100000,
        resetDate: new Date(),
      },
    })

    // Create database subscription record
    await prisma.subscription.create({
      data: {
        userId: user.id,
        provider: 'stripe',
        providerCustomerId: 'cus_123',
        providerSubscriptionId: 'sub_123',
        plan: Plan.PRO,
        status: 'ACTIVE',
      },
    })

    await expect(cancelSubscription(user.id)).resolves.not.toThrow()
  })

  it('should throw error on cancel when subscription is missing', async () => {
    await expect(cancelSubscription('non-existent-user-id')).rejects.toThrow('Active subscription profile not found.')
  })
})
