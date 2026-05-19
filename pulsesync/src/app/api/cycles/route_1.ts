import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  const cycles = await prisma.goalCycle.findMany({ orderBy: { windowOpen: 'asc' } })
  return NextResponse.json(cycles)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = await req.json()
    const cycle = await prisma.goalCycle.create({ data: body })
    await prisma.auditLog.create({
      data: { entityType: 'GoalCycle', entityId: cycle.id, userId: user.id, action: 'CYCLE_CREATED', newValue: body },
    })
    return NextResponse.json(cycle, { status: 201 })
  } catch (e) {
    return NextResponse.json({ error: 'Failed to create cycle' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { id, ...data } = await req.json()
    const old = await prisma.goalCycle.findUnique({ where: { id } })

    if (data.isActive) {
      await prisma.goalCycle.updateMany({ where: { id: { not: id } }, data: { isActive: false } })
    }

    const cycle = await prisma.goalCycle.update({ where: { id }, data })

    await prisma.auditLog.create({
      data: { entityType: 'GoalCycle', entityId: id, userId: user.id, action: 'WINDOW_OVERRIDE', oldValue: old as any, newValue: data },
    })

    return NextResponse.json(cycle)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to update cycle' }, { status: 500 })
  }
}
