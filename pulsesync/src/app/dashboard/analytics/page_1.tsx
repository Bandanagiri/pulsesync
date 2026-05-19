import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { AnalyticsClient } from '@/components/dashboard/AnalyticsClient'

export default async function AnalyticsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const user = session.user as any

  let goalWhere: any = {}
  if (user.role === 'MANAGER') {
    const reports = await prisma.user.findMany({ where: { managerId: user.id }, select: { id: true } })
    goalWhere = { employeeId: { in: reports.map((r: any) => r.id) } }
  }

  const [goals, checkIns, users, depts] = await Promise.all([
    prisma.goal.findMany({ where: goalWhere, include: { employee: { include: { department: true } }, checkIns: true } }),
    prisma.checkIn.findMany({ where: { goal: goalWhere }, include: { goal: { include: { employee: { include: { department: true } } } } } }),
    user.role === 'ADMIN' ? prisma.user.findMany({ include: { department: true } }) : prisma.user.findMany({ where: { managerId: user.id }, include: { department: true } }),
    prisma.department.findMany(),
  ])

  return <AnalyticsClient goals={goals as any} checkIns={checkIns as any} users={users as any} depts={depts as any} userRole={user.role} />
}
