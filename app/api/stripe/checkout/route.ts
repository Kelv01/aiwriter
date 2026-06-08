import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { auth } from "../../../../lib/auth/auth"
import { createCheckoutSession } from "../../../../lib/stripe/billing-service"
import { Plan } from "@prisma/client"

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 })
    }

    const { plan } = await req.json()
    if (!plan) {
      return NextResponse.json({ error: "Invalid plan selection." }, { status: 400 })
    }

    try {
      const url = await createCheckoutSession(session.user.id, plan as Plan)
      return NextResponse.json({ url })
    } catch (err: any) {
      return NextResponse.json({ error: err.message || "Failed to initialize checkout." }, { status: 400 })
    }
  } catch (error: any) {
    console.error("Error inside checkout endpoint:", error.message || error)
    return NextResponse.json({ error: "Failed to initialize checkout." }, { status: 500 })
  }
}
