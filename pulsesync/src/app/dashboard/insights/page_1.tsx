import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { AIInsightsClient } from '@/components/ai/AIInsightsClient'

export default async function InsightsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const user = session.user as any
  const [goals, checkIns] = await Promise.all([
    prisma.goal.findMany({ where: { employeeId: user.id, status: 'APPROVED' }, include: { aiInsights: { orderBy: { generatedAt: 'desc' }, take: 1 } } }),
    prisma.checkIn.findMany({ where: { goal: { employeeId: user.id } }, include: { goal: true } }),
  ])
  return <AIInsightsClient user={user} goals={goals as any} checkIns={checkIns as any} />
}
