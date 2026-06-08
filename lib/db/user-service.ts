import { prisma } from "./prisma"
import { Plan, User } from "@prisma/client"

export async function getUser(userId: string): Promise<User | null> {
  return prisma.user.findUnique({
    where: { id: userId },
  })
}

export async function createUser(data: {
  email: string
  name?: string
  image?: string
  plan?: Plan
}): Promise<User> {
  const resetDate = new Date()
  resetDate.setMonth(resetDate.getMonth() + 1)

  return prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      image: data.image,
      plan: data.plan ?? Plan.FREE,
      resetDate,
      monthlyWords: data.plan === Plan.FREE ? 2000 : 30000,
    },
  })
}

export async function updateUser(
  userId: string,
  data: Partial<Pick<User, "name" | "image" | "plan" | "monthlyWords" | "resetDate">>
): Promise<User> {
  return prisma.user.update({
    where: { id: userId },
    data,
  })
}
