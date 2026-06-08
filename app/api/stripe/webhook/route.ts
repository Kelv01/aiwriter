import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { stripe } from "../../../../lib/stripe/stripe"
import { prisma } from "../../../../lib/db/prisma"
import { Plan, SubscriptionStatus } from "@prisma/client"

const PLAN_WORDS = {
  [Plan.FREE]: 2000,
  [Plan.STARTER]: 30000,
  [Plan.PRO]: 100000,
  [Plan.UNLIMITED]: 500000,
}

function mapStripeStatus(status: string): SubscriptionStatus {
  switch (status) {
    case "active":
      return SubscriptionStatus.ACTIVE
    case "past_due":
      return SubscriptionStatus.PAST_DUE
    case "canceled":
      return SubscriptionStatus.CANCELED
    case "unpaid":
      return SubscriptionStatus.UNPAID
    case "trialing":
      return SubscriptionStatus.TRIALING
    default:
      return SubscriptionStatus.INACTIVE
  }
}

export async function POST(req: Request) {
  const body = await req.text()
  const sig = (await headers()).get("Stripe-Signature")
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!sig || !webhookSecret) {
    return NextResponse.json({ error: "Webhook verification configurations missing." }, { status: 400 })
  }

  let event
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
  } catch (error: any) {
    console.error("Stripe Webhook Signature Verification Failed:", error.message)
    return NextResponse.json({ error: `Signature Verification Failed: ${error.message}` }, { status: 400 })
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as any
        const userId = session.client_reference_id
        const stripeSubscriptionId = session.subscription
        const stripeCustomerId = session.customer
        const plan = session.metadata?.plan as Plan

        if (!userId || !stripeSubscriptionId || !plan) {
          console.error("Missing critical metadata in Stripe checkout session completed event.")
          break
        }

        const subscriptionDetails = await stripe.subscriptions.retrieve(stripeSubscriptionId)
        const status = mapStripeStatus(subscriptionDetails.status)

        const resetDate = new Date()
        resetDate.setMonth(resetDate.getMonth() + 1)

        await prisma.$transaction([
          prisma.subscription.upsert({
            where: { userId },
            create: {
              userId,
              provider: "stripe",
              providerCustomerId: stripeCustomerId,
              providerSubscriptionId: stripeSubscriptionId,
              plan,
              status,
            },
            update: {
              providerCustomerId: stripeCustomerId,
              providerSubscriptionId: stripeSubscriptionId,
              plan,
              status,
            },
          }),
          prisma.user.update({
            where: { id: userId },
            data: {
              plan,
              monthlyWords: PLAN_WORDS[plan],
              resetDate,
            },
          }),
        ])
        break
      }

      case "customer.subscription.updated": {
        const stripeSub = event.data.object as any
        const status = mapStripeStatus(stripeSub.status)

        const subscription = await prisma.subscription.findUnique({
          where: { providerSubscriptionId: stripeSub.id },
        })

        if (!subscription) break

        const priceId = stripeSub.items?.data?.[0]?.price?.id
        let newPlan = subscription.plan
        if (priceId) {
          if (priceId === process.env.STRIPE_PRICE_STARTER) newPlan = Plan.STARTER
          else if (priceId === process.env.STRIPE_PRICE_PRO) newPlan = Plan.PRO
          else if (priceId === process.env.STRIPE_PRICE_UNLIMITED) newPlan = Plan.UNLIMITED
        }

        if (status === SubscriptionStatus.CANCELED || status === SubscriptionStatus.UNPAID) {
          const resetDate = new Date()
          resetDate.setMonth(resetDate.getMonth() + 1)

          await prisma.$transaction([
            prisma.subscription.update({
              where: { id: subscription.id },
              data: { status, plan: Plan.FREE },
            }),
            prisma.user.update({
              where: { id: subscription.userId },
              data: {
                plan: Plan.FREE,
                monthlyWords: PLAN_WORDS[Plan.FREE],
                resetDate,
              },
            }),
          ])
        } else {
          await prisma.$transaction([
            prisma.subscription.update({
              where: { id: subscription.id },
              data: { status, plan: newPlan },
            }),
            prisma.user.update({
              where: { id: subscription.userId },
              data: {
                plan: newPlan,
                monthlyWords: PLAN_WORDS[newPlan],
              },
            }),
          ])
        }
        break
      }

      case "customer.subscription.deleted": {
        const stripeSub = event.data.object as any
        const subscription = await prisma.subscription.findUnique({
          where: { providerSubscriptionId: stripeSub.id },
        })

        if (!subscription) break

        const resetDate = new Date()
        resetDate.setMonth(resetDate.getMonth() + 1)

        await prisma.$transaction([
          prisma.subscription.update({
            where: { id: subscription.id },
            data: { status: SubscriptionStatus.CANCELED },
          }),
          prisma.user.update({
            where: { id: subscription.userId },
            data: {
              plan: Plan.FREE,
              monthlyWords: PLAN_WORDS[Plan.FREE],
              resetDate,
            },
          }),
        ])
        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error("Stripe Webhook Event Processing Failed:", error.message || error)
    return NextResponse.json({ error: "Webhook event execution failure." }, { status: 500 })
  }
}
