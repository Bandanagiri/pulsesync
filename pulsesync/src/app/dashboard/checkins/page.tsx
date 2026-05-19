import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { CheckInsClient } from '@/components/checkins/CheckInsClient'
import { MgrCheckInsClient } from '@/components/checkins/MgrCheckInsClient'

export default async function CheckInsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const user = session.user as any

  if (user.role === 'MANAGER' || user.role === 'ADMIN') {
    const reports = await prisma.user.findMany({
      where: { managerId: user.id },
      include: { department: true },
    })
    const reportIds = reports.map((r: any) => r.id)
    const [goals, checkIns] = await Promise.all([
      prisma.goal.findMany({
        where: { employeeId: { in: reportIds }, status: 'APPROVED' },
        include: { employee: { include: { department: true } } },
      }),
      prisma.checkIn.findMany({
        where: { goal: { employeeId: { in: reportIds } } },
        include: { goal: true },
      }),
    ])
    return <MgrCheckInsClient user={user} team={reports as any} goals={goals as any} checkIns={checkIns as any} />
  }

  const [goals, checkIns, cycle] = await Promise.all([
    prisma.goal.findMany({
      where: { employeeId: user.id, status: 'APPROVED' },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.checkIn.findMany({
      where: { goal: { employeeId: user.id } },
    }),
    prisma.goalCycle.findFirst({ where: { isActive: true } }),
  ])
  return <CheckInsClient user={user} goals={goals as any} initialCheckIns={checkIns as any} activeCycle={cycle as any} />
}
