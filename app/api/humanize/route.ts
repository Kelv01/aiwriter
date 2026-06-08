import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { z } from "zod"
import { auth } from "../../../lib/auth/auth"
import { prisma } from "../../../lib/db/prisma"
import { getUser } from "../../../lib/db/user-service"
import { getUsage } from "../../../lib/db/usage-service"
import { humanizeText } from "../../../lib/ai/humanizer"
import { Tone, Level, Plan } from "@prisma/client"
import { checkRateLimit } from "../../../lib/security/rate-limit"
import { sanitizeInputText } from "../../../lib/security/sanitize"
import { getSecurityHeaders } from "../../../lib/security/headers"
import { countWords } from "../../../lib/utils"

const humanizeRequestSchema = z.object({
  text: z.string().min(1, "Text content is required."),
  tone: z.nativeEnum(Tone),
  level: z.nativeEnum(Level),
})

const PLAN_LIMITS = {
  [Plan.FREE]: { maxWordsPerRequest: 1000 },
  [Plan.STARTER]: { maxWordsPerRequest: 1500 },
  [Plan.PRO]: { maxWordsPerRequest: 3000 },
  [Plan.UNLIMITED]: { maxWordsPerRequest: 5000 },
}

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401, headers: getSecurityHeaders() }
      )
    }

    const userId = session.user.id

    const body = await req.json()
    const validation = humanizeRequestSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400, headers: getSecurityHeaders() }
      )
    }

    // Sanitize input text to prevent XSS script injection vectors
    const rawText = validation.data.text
    const text = sanitizeInputText(rawText)

    if (text.length === 0) {
      return NextResponse.json(
        { error: "Invalid text input. HTML-only content is not permitted." },
        { status: 400, headers: getSecurityHeaders() }
      )
    }

    const { tone, level } = validation.data
    const wordCount = countWords(text)

    const user = await getUser(userId)
    if (!user) {
      return NextResponse.json(
        { error: "User profile not found." },
        { status: 404, headers: getSecurityHeaders() }
      )
    }

    // Centralized sliding-window rate limit validation check
    const maxRequestsPerMinute = user.plan === Plan.FREE ? 5 : 15
    const rateLimit = await checkRateLimit(userId, maxRequestsPerMinute, 60)
    
    if (!rateLimit.success) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a minute before submitting again." },
        { status: 429, headers: getSecurityHeaders() }
      )
    }

    const limits = PLAN_LIMITS[user.plan]
    if (wordCount > limits.maxWordsPerRequest) {
      return NextResponse.json(
        { error: `Your plan limits single requests to a maximum of ${limits.maxWordsPerRequest} words. Your input contains ${wordCount} words.` },
        { status: 400, headers: getSecurityHeaders() }
      )
    }

    const usage = await getUsage(userId)
    const totalNewUsage = usage.wordsUsed + wordCount
    if (totalNewUsage > user.monthlyWords) {
      return NextResponse.json(
        { error: `Insufficient word credits. You have consumed ${usage.wordsUsed} of your ${user.monthlyWords} monthly words.` },
        { status: 403, headers: getSecurityHeaders() }
      )
    }

    const humanizedText = await humanizeText(text, tone, level)

    const [_, updatedUsage] = await prisma.$transaction([
      prisma.transformation.create({
        data: {
          userId,
          originalText: text,
          humanizedText,
          tone,
          level,
          wordsUsed: wordCount,
        },
      }),
      prisma.usage.update({
        where: { id: usage.id },
        data: {
          wordsUsed: {
            increment: wordCount,
          },
        },
      }),
    ])

    const remainingWords = Math.max(0, user.monthlyWords - updatedUsage.wordsUsed)

    return NextResponse.json({
      success: true,
      humanizedText,
      wordsUsed: wordCount,
      remainingWords,
    }, {
      headers: getSecurityHeaders()
    })
  } catch (error: any) {
    console.error("Error inside /api/humanize API endpoint:", error.message || error)
    return NextResponse.json(
      { error: "An unexpected server error occurred. Please try again." },
      { status: 500, headers: getSecurityHeaders() }
    )
  }
}
