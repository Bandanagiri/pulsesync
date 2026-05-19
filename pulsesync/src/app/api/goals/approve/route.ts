import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { calcProgressScore } from '@/lib/scoring'

const ApproveSchema = z.object({
  goalIds: z.array(z.string()),
  action: z.enum(['APPROVED', 'REJECTED', 'RETURNED']),
  comment: z.string().optional(),
  edits: z.record(z.object({ target: z.number().optional(), weightage: z.number().optional() })).optional(),
})

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any
  if (user.role !== 'MANAGER' && user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = ApproveSchema.parse(await req.json())
    const results = []

    for (const goalId of body.goalIds) {
      const goal = await prisma.goal.findUnique({
        where: { id: goalId },
        include: { employee: { select: { name: true, managerId: true } } },
      })
      if (!goal) continue

      const edit = body.edits?.[goalId]
      const updateData: any = {
        status: body.action === 'APPROVED' ? 'APPROVED' : body.action === 'REJECTED' ? 'REJECTED' : 'DRAFT',
      }
      if (edit?.target) updateData.target = edit.target
      if (edit?.weightage) updateData.weightage = edit.weightage

      const updated = await prisma.goal.update({ where: { id: goalId }, data: updateData })

      // Record approval
      await prisma.goalApproval.create({
        data: {
          goalId, managerId: user.id, action: body.action,
          comment: body.comment,
          editedTarget: edit?.target,
          editedWeightage: edit?.weightage,
        },
      })

      // Audit log for edits
      if (edit?.target || edit?.weightage) {
        await prisma.auditLog.create({
          data: {
            entityType: 'Goal', entityId: goalId, userId: user.id,
            action: edit?.target ? 'TARGET_EDITED' : 'WEIGHTAGE_EDITED',
            oldValue: { target: goal.target, weightage: goal.weightage },
            newValue: { target: edit?.target || goal.target, weightage: edit?.weightage || goal.weightage },
            goalId,
          },
        })
      }

      // Notify employee
      await prisma.notification.create({
        data: {
          userId: goal.employeeId, type: `GOAL_${body.action}`,
          title: `Goal ${body.action === 'APPROVED' ? 'Approved' : body.action === 'REJECTED' ? 'Rejected' : 'Returned for Rework'}`,
          body: `"${goal.title}" has been ${body.action.toLowerCase()}${body.comment ? `: ${body.comment}` : '.'}`,
          deepLink: '/dashboard/goals',
        },
      })

      results.push(updated)
    }

    return NextResponse.json({ ok: true, updated: results.length })
  } catch (e: any) {
    if (e.name === 'ZodError') return NextResponse.json({ error: e.errors }, { status: 400 })
    return NextResponse.json({ error: 'Approval failed' }, { status: 500 })
  }
}
