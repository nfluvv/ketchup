import "server-only"
import { prisma } from "@/shared/server/db/prisma"

export async function getPremiumUntil(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { premiumUntil: true },
  })
  return user?.premiumUntil ?? null
}
