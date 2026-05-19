import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { EmployeeDashboard } from '@/components/dashboard/EmployeeDashboard'
import { ManagerDashboard } from '@/components/dashboard/ManagerDashboard'
import { AdminDashboard } from '@/components/dashboard/AdminDashboard'
import { prisma } from '@/lib/prisma'

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const user = session.user as any

  if (user.role === 'EMPLOYEE') {
    const [goals, checkIns, cycle] = await Promise.all([
      prisma.goal.findMany({ where: { employeeId: user.id }, include: { checkIns: true, cycle: true }, orderBy: { createdAt: 'desc' } }),
      prisma.checkIn.findMany({ where: { goal: { employeeId: user.id } }, include: { goal: true } }),
      prisma.goalCycle.findFirst({ where: { isActive: true } }),
    ])
    return <EmployeeDashboard user={user} goals={goals as any} checkIns={checkIns as any} activeCycle={cycle as any} />
  }

  if (user.role === 'MANAGER') {
    const reports = await prisma.user.findMany({ where: { managerId: user.id }, select: { id: true } })
    const reportIds = reports.map(r => r.id)
    const [goals, checkIns, teamUsers, cycle] = await Promise.all([
      prisma.goal.findMany({ where: { employeeId: { in: reportIds } }, include: { employee: { include: { department: true } }, checkIns: true }, orderBy: { createdAt: 'desc' } }),
      prisma.checkIn.findMany({ where: { goal: { employeeId: { in: reportIds } } }, include: { goal: true } }),
      prisma.user.findMany({ where: { managerId: user.id }, include: { department: true } }),
      prisma.goalCycle.findFirst({ where: { isActive: true } }),
    ])
    return <ManagerDashboard user={user} goals={goals as any} checkIns={checkIns as any} team={teamUsers as any} activeCycle={cycle as any} />
  }

  if (user.role === 'ADMIN') {
    const [users, goals, checkIns, escalations, cycle] = await Promise.all([
      prisma.user.findMany({ include: { department: true }, orderBy: { role: 'asc' } }),
      prisma.goal.findMany({ include: { employee: { include: { department: true } }, checkIns: true }, orderBy: { createdAt: 'desc' } }),
      prisma.checkIn.findMany({ include: { goal: { include: { employee: true } } } }),
      prisma.escalation.findMany({ where: { status: 'OPEN' }, include: { user: true } }),
      prisma.goalCycle.findFirst({ where: { isActive: true } }),
    ])
    return <AdminDashboard user={user} users={users as any} goals={goals as any} checkIns={checkIns as any} openEscalations={escalations.length} activeCycle={cycle as any} />
  }

  redirect('/login')
}
