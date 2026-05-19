import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { calcProgressScore } from '@/lib/scoring'
import { z } from 'zod'

const CheckInSchema = z.object({
  goalId: z.string(),
  cyclePhase: z.string(),
  actualAchievement: z.number().optional(),
  status: z.enum(['NOT_STARTED', 'ON_TRACK', 'COMPLETED']),
  employeeComment: z.string().optional(),
  moodRating: z.number().min(1).max(5).optional(),
})

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any
  const { searchParams } = new URL(req.url)
  const goalId = searchParams.get('goalId')
  const phase = searchParams.get('phase')
  const employeeId = searchParams.get('employeeId')

  try {
    let where: any = {}
    if (goalId) where.goalId = goalId
    if (phase) where.cyclePhase = phase
    if (employeeId) {
      where.goal = { employeeId }
    } else if (user.role === 'EMPLOYEE') {
      where.goal = { employeeId: user.id }
    } else if (user.role === 'MANAGER') {
      const reports = await prisma.user.findMany({ where: { managerId: user.id }, select: { id: true } })
      const ids = [user.id, ...reports.map(r => r.id)]
      where.goal = { employeeId: { in: ids } }
    }

    const checkIns = await prisma.checkIn.findMany({
      where,
      include: { goal: { select: { id: true, title: true, uom: true, target: true, employeeId: true } } },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(checkIns)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to fetch check-ins' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any

  try {
    const body = CheckInSchema.parse(await req.json())
    const goal = await prisma.goal.findUnique({ where: { id: body.goalId } })
    if (!goal) return NextResponse.json({ error: 'Goal not found' }, { status: 404 })
    if (goal.employeeId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const progressScore = body.actualAchievement != null
      ? calcProgressScore(goal.uom as any, goal.target, body.actualAchievement)
      : undefined

    const existing = await prisma.checkIn.findFirst({
      where: { goalId: body.goalId, cyclePhase: body.cyclePhase },
    })

    let checkIn
    if (existing) {
      checkIn = await prisma.checkIn.update({
        where: { id: existing.id },
        data: { ...body, progressScore, plannedTarget: goal.target, checkedInAt: new Date() },
      })
    } else {
      checkIn = await prisma.checkIn.create({
        data: { ...body, progressScore, plannedTarget: goal.target, checkedInAt: new Date() },
      })
    }

    return NextResponse.json(checkIn)
  } catch (e: any) {
    if (e.name === 'ZodError') return NextResponse.json({ error: e.errors }, { status: 400 })
    return NextResponse.json({ error: 'Failed to save check-in' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any
  if (user.role !== 'MANAGER' && user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { checkInId, managerComment } = await req.json()
    const updated = await prisma.checkIn.update({
      where: { id: checkInId },
      data: { managerComment, managerCheckedAt: new Date() },
    })
    return NextResponse.json(updated)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to update check-in' }, { status: 500 })
  }
}
