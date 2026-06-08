import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { auth } from "../../../../lib/auth/auth"
import { prisma } from "../../../../lib/db/prisma"
import { getUser } from "../../../../lib/db/user-service"
import { getUsage } from "../../../../lib/db/usage-service"

export async function GET(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 })
    }

    const userId = session.user.id

    let user = await getUser(userId)
    if (!user) {
      return NextResponse.json({ error: "User profile not found." }, { status: 404 })
    }

    const now = new Date()
    if (now >= user.resetDate) {
      const nextResetDate = new Date(user.resetDate)
      nextResetDate.setMonth(nextResetDate.getMonth() + 1)

      const usageRecord = await getUsage(userId)

      const [updatedUser] = await prisma.$transaction([
        prisma.user.update({
          where: { id: userId },
          data: { resetDate: nextResetDate },
        }),
        prisma.usage.update({
          where: { id: usageRecord.id },
          data: { wordsUsed: 0 },
        }),
      ])

      user = updatedUser
    }

    const usage = await getUsage(userId)

    return NextResponse.json({
      plan: user.plan,
      wordsUsed: usage.wordsUsed,
      monthlyWords: user.monthlyWords,
      remainingWords: Math.max(0, user.monthlyWords - usage.wordsUsed),
      resetDate: user.resetDate,
    })
  } catch (error: any) {
    console.error("Error inside /api/user/usage API endpoint:", error.message || error)
    return NextResponse.json(
      { error: "An unexpected server error occurred. Please try again." },
      { status: 500 }
    )
  }
}
