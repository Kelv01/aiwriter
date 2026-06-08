import { prisma } from "./prisma"
import { Usage } from "@prisma/client"

export async function getUsage(userId: string): Promise<Usage> {
  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()

  let usage = await prisma.usage.findFirst({
    where: {
      userId,
      currentMonth,
      currentYear,
    },
  })

  if (!usage) {
    usage = await prisma.usage.create({
      data: {
        userId,
        wordsUsed: 0,
        currentMonth,
        currentYear,
      },
    })
  }

  return usage
}

export async function updateUsage(userId: string, wordsUsed: number): Promise<Usage> {
  const currentUsage = await getUsage(userId)

  return prisma.usage.update({
    where: { id: currentUsage.id },
    data: {
      wordsUsed: {
        increment: wordsUsed,
      },
    },
  })
}

export async function resetUsage(userId: string): Promise<Usage> {
  const currentUsage = await getUsage(userId)

  return prisma.usage.update({
    where: { id: currentUsage.id },
    data: {
      wordsUsed: 0,
    },
  })
}
