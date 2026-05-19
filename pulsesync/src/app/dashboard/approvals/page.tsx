import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { ApprovalsClient } from '@/components/goals/ApprovalsClient'

export default async function ApprovalsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const user = session.user as any
  if (user.role === 'EMPLOYEE') redirect('/dashboard')

  const reports = await prisma.user.findMany({ where: { managerId: user.id }, select: { id: true } })
  const reportIds = reports.map((r: any) => r.id)

  const pending = await prisma.goal.findMany({
    where: { employeeId: { in: reportIds }, status: 'SUBMITTED' },
    include: { employee: { include: { department: true } }, cycle: true, aiInsights: { orderBy: { generatedAt: 'desc' }, take: 1 } },
    orderBy: { createdAt: 'asc' },
  })

  return <ApprovalsClient user={user} initialPending={pending as any} />
}
