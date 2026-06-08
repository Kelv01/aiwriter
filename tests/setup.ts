import { vi, beforeEach, afterAll } from 'vitest'
import { prisma } from '../lib/db/prisma'

// Mock Google GenAI SDK
vi.mock('@google/genai', () => {
  return {
    GoogleGenAI: class {
      models = {
        generateContent: vi.fn().mockResolvedValue({
          text: 'This is a humanized text response from Gemini.',
        }),
      }
    },
  }
})

// Mock Stripe SDK
vi.mock('stripe', () => {
  return {
    default: class {
      checkout = {
        sessions: {
          create: vi.fn().mockResolvedValue({ url: 'https://checkout.stripe.com/test-session' }),
        },
      }
      billingPortal = {
        sessions: {
          create: vi.fn().mockResolvedValue({ url: 'https://billing.stripe.com/test-portal' }),
        },
      }
      subscriptions = {
        cancel: vi.fn().mockResolvedValue({ id: 'sub_test_123', status: 'canceled' }),
        retrieve: vi.fn().mockResolvedValue({ id: 'sub_test_123', status: 'active' }),
      }
      webhooks = {
        constructEvent: vi.fn().mockImplementation((body) => {
          return JSON.parse(body)
        }),
      }
    },
  }
})

// Mock Better Auth
vi.mock('../lib/auth/auth', () => {
  const mockGetSession = vi.fn().mockResolvedValue({
    user: {
      id: 'mock-user-id',
      email: 'mock-user@example.com',
      plan: 'FREE',
    },
  })
  return {
    auth: {
      api: {
        getSession: mockGetSession,
      },
    },
  }
})

// Mock next/headers
vi.mock('next/headers', () => {
  return {
    headers: vi.fn().mockImplementation(async () => {
      return (globalThis as any).mockHeaders || new Headers()
    }),
    cookies: vi.fn().mockResolvedValue({
      get: vi.fn(),
      set: vi.fn(),
    }),
  }
})

// Database clean up hook before each test
beforeEach(async () => {
  const tablenames = ['Transformation', 'Subscription', 'Usage', 'Session', 'Account', 'User']
  for (const tablename of tablenames) {
    try {
      await prisma.$executeRawUnsafe(`TRUNCATE TABLE "${tablename}" CASCADE;`)
    } catch (e) {
      // Ignore errors if tables are missing or locked
    }
  }
})

// Disconnect database client after all tests
afterAll(async () => {
  await prisma.$disconnect()
})
