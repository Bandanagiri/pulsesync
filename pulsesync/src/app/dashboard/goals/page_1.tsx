import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { GoalsClient } from '@/components/goals/GoalsClient'

export default async function GoalsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const user = session.user as any

  const [goals, cycle] = await Promise.all([
    prisma.goal.findMany({
      where: { employeeId: user.id },
      include: { checkIns: true, aiInsights: { orderBy: { generatedAt: 'desc' }, take: 1 } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.goalCycle.findFirst({ where: { isActive: true } }),
  ])

  return <GoalsClient user={user} initialGoals={goals as any} cycle={cycle as any} />
}
