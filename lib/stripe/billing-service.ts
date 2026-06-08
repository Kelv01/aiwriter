import { stripe } from "./stripe"
import { getUser } from "../db/user-service"
import { Plan } from "@prisma/client"
import { prisma } from "../db/prisma"

export const PRICE_IDS: Record<Exclude<Plan, typeof Plan.FREE>, string> = {
  [Plan.STARTER]: process.env.STRIPE_PRICE_STARTER || "price_starter_placeholder",
  [Plan.PRO]: process.env.STRIPE_PRICE_PRO || "price_pro_placeholder",
  [Plan.UNLIMITED]: process.env.STRIPE_PRICE_UNLIMITED || "price_unlimited_placeholder",
}

export async function createCheckoutSession(userId: string, plan: Plan): Promise<string> {
  if (plan === Plan.FREE || !(plan in PRICE_IDS)) {
    throw new Error("Invalid plan selection.")
  }

  const user = await getUser(userId)
  if (!user) {
    throw new Error("User profile not found.")
  }

  const stripeSession = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "subscription",
    line_items: [{ price: PRICE_IDS[plan as Exclude<Plan, typeof Plan.FREE>], quantity: 1 }],
    customer_email: user.email,
    client_reference_id: user.id,
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?checkout=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?checkout=cancel`,
    metadata: {
      userId: user.id,
      plan: plan,
    },
  })

  if (!stripeSession.url) {
    throw new Error("Failed to initialize checkout session URL.")
  }

  return stripeSession.url
}

export async function cancelSubscription(userId: string): Promise<void> {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
  })

  if (!subscription) {
    throw new Error("Active subscription profile not found.")
  }

  await stripe.subscriptions.cancel(subscription.providerSubscriptionId)
}
