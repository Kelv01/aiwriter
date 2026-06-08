import { prisma } from "./prisma"
import { Transformation, Tone, Level } from "@prisma/client"

export interface TransformationInput {
  userId: string
  originalText: string
  humanizedText: string
  tone: Tone
  level: Level
  wordsUsed: number
}

export interface GetTransformationsOptions {
  page?: number
  limit?: number
  tone?: Tone
  level?: Level
  query?: string
}

export async function createTransformation(
  input: TransformationInput
): Promise<Transformation> {
  return prisma.transformation.create({
    data: input,
  })
}

export async function getTransformations(
  userId: string,
  options?: GetTransformationsOptions
): Promise<{ transformations: Transformation[]; total: number }> {
  const page = options?.page ?? 1
  const limit = options?.limit ?? 10
  const skip = (page - 1) * limit

  const where: any = { userId }

  if (options?.tone) {
    where.tone = options.tone
  }
  if (options?.level) {
    where.level = options.level
  }
  if (options?.query) {
    where.OR = [
      { originalText: { contains: options.query, mode: "insensitive" } },
      { humanizedText: { contains: options.query, mode: "insensitive" } },
    ]
  }

  const [transformations, total] = await prisma.$transaction([
    prisma.transformation.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.transformation.count({ where }),
  ])

  return { transformations, total }
}
