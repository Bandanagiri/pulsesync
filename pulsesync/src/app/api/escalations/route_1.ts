import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const escalations = await prisma.escalation.findMany({
    include: { user: { select: { name: true, email: true, avatar: true, hue: true } } },
    orderBy: { triggeredAt: 'desc' },
  })
  return NextResponse.json(escalations)
}

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id, action } = await req.json()
  if (action === 'resolve') {
    const updated = await prisma.escalation.update({
      where: { id },
      data: { status: 'RESOLVED', resolvedAt: new Date() },
    })
    return NextResponse.json(updated)
  }
  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}
