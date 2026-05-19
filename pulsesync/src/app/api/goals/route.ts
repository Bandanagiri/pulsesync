import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const GoalSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().optional(),
  thrustArea: z.string(),
  uom: z.enum(['NUMERIC_MIN', 'NUMERIC_MAX', 'TIMELINE', 'ZERO']),
  target: z.number(),
  weightage: z.number().min(10).max(100),
  cycleId: z.string(),
})

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any

  try {
    let goals
    if (user.role === 'ADMIN') {
      goals = await prisma.goal.findMany({
        include: { employee: { select: { id: true, name: true, avatar: true, hue: true, department: { select: { name: true } } } }, cycle: true, checkIns: true, approvals: true },
        orderBy: { createdAt: 'desc' },
      })
    } else if (user.role === 'MANAGER') {
      const reports = await prisma.user.findMany({ where: { managerId: user.id }, select: { id: true } })
      const reportIds = [user.id, ...reports.map(r => r.id)]
      goals = await prisma.goal.findMany({
        where: { employeeId: { in: reportIds } },
        include: { employee: { select: { id: true, name: true, avatar: true, hue: true, department: { select: { name: true } } } }, cycle: true, checkIns: true, approvals: true },
        orderBy: { createdAt: 'desc' },
      })
    } else {
      goals = await prisma.goal.findMany({
        where: { employeeId: user.id },
        include: { employee: { select: { id: true, name: true, avatar: true, hue: true, department: { select: { name: true } } } }, cycle: true, checkIns: true, approvals: true },
        orderBy: { createdAt: 'desc' },
      })
    }
    return NextResponse.json(goals)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to fetch goals' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any

  try {
    const body = await req.json()
    const data = GoalSchema.parse(body)

    // Check existing goals count and weightage
    const existing = await prisma.goal.findMany({ where: { employeeId: user.id, cycleId: data.cycleId } })
    if (existing.length >= 8) return NextResponse.json({ error: 'Maximum 8 goals per employee per cycle' }, { status: 400 })
    const totalWt = existing.reduce((a, g) => a + g.weightage, 0)
    if (totalWt + data.weightage > 100) return NextResponse.json({ error: `Total weightage cannot exceed 100%. Available: ${100 - totalWt}%` }, { status: 400 })

    const goal = await prisma.goal.create({
      data: { ...data, employeeId: user.id, status: 'DRAFT' },
      include: { employee: { select: { id: true, name: true } }, cycle: true },
    })
    return NextResponse.json(goal, { status: 201 })
  } catch (e: any) {
    if (e.name === 'ZodError') return NextResponse.json({ error: e.errors }, { status: 400 })
    return NextResponse.json({ error: 'Failed to create goal' }, { status: 500 })
  }
}
