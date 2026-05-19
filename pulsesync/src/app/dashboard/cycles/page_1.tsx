import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { CyclesClient } from '@/components/dashboard/CyclesClient'

export default async function CyclesPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const user = session.user as any
  if (user.role !== 'ADMIN') redirect('/dashboard')
  const cycles = await prisma.goalCycle.findMany({ orderBy: { windowOpen: 'asc' } })
  return <CyclesClient initialCycles={cycles as any} />
}
