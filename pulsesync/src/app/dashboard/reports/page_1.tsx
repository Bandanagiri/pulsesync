import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { ReportsClient } from '@/components/dashboard/ReportsClient'

export default async function ReportsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const user = session.user as any
  if (user.role === 'EMPLOYEE') redirect('/dashboard')

  let where: any = {}
  if (user.role === 'MANAGER') {
    const reports = await prisma.user.findMany({ where: { managerId: user.id }, select: { id: true } })
    where = { employeeId: { in: reports.map((r: any) => r.id) } }
  }

  const [goals, depts] = await Promise.all([
    prisma.goal.findMany({
      where,
      include: { employee: { include: { department: true } }, checkIns: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.department.findMany({ select: { name: true } }),
  ])

  return <ReportsClient initialGoals={goals as any} depts={depts.map(d => d.name)} userRole={user.role} />
}
