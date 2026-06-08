import { prisma } from "../db/prisma"

export async function checkRateLimit(
  userId: string,
  maxRequests: number,
  windowSeconds: number = 60
): Promise<{ success: boolean; count: number }> {
  const windowStart = new Date(Date.now() - windowSeconds * 1000)
  
  const count = await prisma.transformation.count({
    where: {
      userId,
      createdAt: { gte: windowStart },
    },
  })

  return {
    success: count < maxRequests,
    count,
  }
}
