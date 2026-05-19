import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { EscalationsClient } from '@/components/dashboard/EscalationsClient'

export default async function EscalationsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const user = session.user as any
  if (user.role !== 'ADMIN') redirect('/dashboard')

  const escalations = await prisma.escalation.findMany({
    include: { user: { select: { name: true, email: true, avatar: true, hue: true } } },
    orderBy: { triggeredAt: 'desc' },
  })

  return <EscalationsClient initialEscalations={escalations as any} />
}
