import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const goal = await prisma.goal.findUnique({
    where: { id: params.id },
    include: { employee: true, cycle: true, checkIns: true, approvals: { include: { manager: { select: { id: true, name: true } } } }, aiInsights: true },
  })
  if (!goal) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(goal)
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any

  try {
    const body = await req.json()
    const goal = await prisma.goal.findUnique({ where: { id: params.id } })
    if (!goal) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    // Only owner or manager/admin can update
    if (goal.employeeId !== user.id && user.role !== 'MANAGER' && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Log audit if goal is locked
    if (goal.status === 'LOCKED' || goal.status === 'APPROVED') {
      await prisma.auditLog.create({
        data: {
          entityType: 'Goal', entityId: goal.id, userId: user.id,
          action: 'GOAL_FIELD_UPDATED',
          oldValue: goal as any, newValue: { ...goal, ...body },
          goalId: goal.id,
        },
      })
    }

    const updated = await prisma.goal.update({ where: { id: params.id }, data: body })
    return NextResponse.json(updated)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to update goal' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any

  const goal = await prisma.goal.findUnique({ where: { id: params.id } })
  if (!goal) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (goal.employeeId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  if (goal.status !== 'DRAFT') return NextResponse.json({ error: 'Only DRAFT goals can be deleted' }, { status: 400 })

  await prisma.goal.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
