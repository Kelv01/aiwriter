import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { auth } from "../../../../lib/auth/auth"
import { stripe } from "../../../../lib/stripe/stripe"
import { prisma } from "../../../../lib/db/prisma"

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 })
    }

    const subscription = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
    })

    if (!subscription) {
      return NextResponse.json({ error: "Active billing profile not found." }, { status: 400 })
    }

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: subscription.providerCustomerId,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
    })

    return NextResponse.json({ url: portalSession.url })
  } catch (error: any) {
    console.error("Error creating billing portal session:", error.message || error)
    return NextResponse.json({ error: "Failed to initialize portal." }, { status: 500 })
  }
}
