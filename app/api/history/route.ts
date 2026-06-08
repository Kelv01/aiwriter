import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { auth } from "../../../lib/auth/auth"
import { getTransformations } from "../../../lib/db/transformation-service"
import { Tone, Level } from "@prisma/client"

export async function GET(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 })
    }

    const userId = session.user.id

    const { searchParams } = new URL(req.url)
    
    const pageStr = searchParams.get("page")
    const page = pageStr ? Math.max(1, parseInt(pageStr, 10) || 1) : 1
    
    const limitStr = searchParams.get("limit")
    const parsedLimit = limitStr ? parseInt(limitStr, 10) || 10 : 10
    const limit = Math.min(50, Math.max(1, parsedLimit))

    const toneParam = searchParams.get("tone") as Tone | null
    const tone = toneParam && Object.values(Tone).includes(toneParam) ? toneParam : undefined

    const levelParam = searchParams.get("level") as Level | null
    const level = levelParam && Object.values(Level).includes(levelParam) ? levelParam : undefined

    const query = searchParams.get("query") || undefined

    const { transformations, total } = await getTransformations(userId, {
      page,
      limit,
      tone,
      level,
      query,
    })

    return NextResponse.json({
      transformations,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error: any) {
    console.error("Error inside /api/history API endpoint:", error.message || error)
    return NextResponse.json(
      { error: "An unexpected server error occurred. Please try again." },
      { status: 500 }
    )
  }
}
