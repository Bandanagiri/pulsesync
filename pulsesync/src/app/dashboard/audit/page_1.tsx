import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { AuditClient } from '@/components/dashboard/AuditClient'

export default async function AuditPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const user = session.user as any
  if (user.role !== 'ADMIN') redirect('/dashboard')

  const logs = await prisma.auditLog.findMany({
    include: { user: { select: { name: true, avatar: true, hue: true } } },
    orderBy: { timestamp: 'desc' },
    take: 100,
  })

  return <AuditClient initialLogs={logs as any} />
}
