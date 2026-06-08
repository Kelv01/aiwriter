import { describe, it, expect, beforeEach, vi } from 'vitest'
import { GET } from '../../app/api/history/route'
import { POST } from '../../app/api/humanize/route'
import { prisma } from '../../lib/db/prisma'
import { auth } from '../../lib/auth/auth'
import { Plan, Tone, Level } from '@prisma/client'
import { sanitizeInputText } from '../../lib/security/sanitize'

describe('Security Verification', () => {
  beforeEach(async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: {
        id: 'user-a-id',
        email: 'usera@example.com',
        plan: Plan.FREE,
      },
    } as any)

    await prisma.user.create({
      data: {
        id: 'user-a-id',
        email: 'usera@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate: new Date(),
      },
    })

    await prisma.user.create({
      data: {
        id: 'user-b-id',
        email: 'userb@example.com',
        plan: Plan.FREE,
        monthlyWords: 2000,
        resetDate: new Date(),
      },
    })
  })

  it('SEC-2.1: should not expose User B history to User A', async () => {
    // 1. Create history for User B
    await prisma.transformation.create({
      data: {
        userId: 'user-b-id',
        originalText: 'Secret document of user B',
        humanizedText: 'B secret text',
        tone: Tone. CASUAL,
        level: Level.LIGHT,
        wordsUsed: 5,
      },
    })

    // 2. Create history for User A
    await prisma.transformation.create({
      data: {
        userId: 'user-a-id',
        originalText: 'Standard user A document',
        humanizedText: 'A standard text',
        tone: Tone. CASUAL,
        level: Level.LIGHT,
        wordsUsed: 5,
      },
    })

    // 3. Request history as User A
    const req = new Request('http://localhost:3000/api/history')
    const res = await GET(req)
    expect(res.status).toBe(200)

    const json = await res.json()
    // User A should only see User A's history
    expect(json.transformations.length).toBe(1)
    expect(json.transformations[0].originalText).toBe('Standard user A document')
    expect(json.transformations[0].userId).toBe('user-a-id')
  })

  it('SEC-3.1: should sanitize XSS payload in input text', () => {
    const dangerousPayload = '<script>alert("xss")</script>Hello <b>world</b>!'
    const cleanOutput = sanitizeInputText(dangerousPayload)

    // Script tags and HTML tags must be removed
    expect(cleanOutput).not.toContain('<script>')
    expect(cleanOutput).not.toContain('<b>')
    expect(cleanOutput).toBe('Hello world!')
  })

  it('SEC-3.1: should reject HTML-only content in humanize endpoint', async () => {
    // Sending just script tag which is sanitized to empty string
    const req = new Request('http://localhost:3000/api/humanize', {
      method: 'POST',
      body: JSON.stringify({
        text: '<script>alert("xss")</script>',
        tone: Tone. CASUAL,
        level: Level.MEDIUM,
      }),
    })

    const res = await POST(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('Invalid text input. HTML-only content is not permitted.')
  })
})
