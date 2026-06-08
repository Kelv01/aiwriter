import Stripe from "stripe"

const stripeSecretKey = process.env.STRIPE_SECRET_KEY

if (!stripeSecretKey) {
  console.warn("Warning: STRIPE_SECRET_KEY environment variable is not defined.")
}

export const stripe = new Stripe(stripeSecretKey || "placeholder_secret", {
  apiVersion: "2024-12-18.acac" as any,
})
