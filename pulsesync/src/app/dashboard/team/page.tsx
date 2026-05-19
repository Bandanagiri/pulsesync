// src/app/dashboard/team/page.tsx
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { TeamViewClient } from '@/components/dashboard/TeamViewClient'

export default async function TeamPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const u = session.user as any
  if (u.role === 'EMPLOYEE') redirect('/dashboard')
  const reports = await prisma.user.findMany({ where: { managerId: u.id }, include: { department: true } })
  const ids = reports.map((r: any) => r.id)
  const [goals, cis] = await Promise.all([
    prisma.goal.findMany({ where: { employeeId: { in: ids }, status: 'APPROVED' }, include: { employee: true } }),
    prisma.checkIn.findMany({ where: { goal: { employeeId: { in: ids } } }, include: { goal: true } }),
  ])
  return <TeamViewClient team={reports as any} goals={goals as any} checkIns={cis as any} />
}
