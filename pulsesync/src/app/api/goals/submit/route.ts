import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any

  try {
    const { cycleId } = await req.json()
    const goals = await prisma.goal.findMany({
      where: { employeeId: user.id, cycleId, status: 'DRAFT' },
    })
    if (goals.length === 0) return NextResponse.json({ error: 'No draft goals to submit' }, { status: 400 })

    const totalWt = goals.reduce((a, g) => a + g.weightage, 0)
    if (Math.round(totalWt) !== 100) {
      return NextResponse.json({ error: `Total weightage must equal 100%. Current: ${totalWt.toFixed(1)}%` }, { status: 400 })
    }

    await prisma.goal.updateMany({
      where: { employeeId: user.id, cycleId, status: 'DRAFT' },
      data: { status: 'SUBMITTED' },
    })

    // Create notification for manager
    const manager = await prisma.user.findUnique({ where: { id: user.managerId || '' } })
    if (manager) {
      await prisma.notification.create({
        data: {
          userId: manager.id, type: 'GOAL_SUBMITTED',
          title: 'Goals Submitted for Approval',
          body: `${user.name} has submitted ${goals.length} goals for your review.`,
          deepLink: '/dashboard/approvals',
        },
      })
    }

    return NextResponse.json({ ok: true, submitted: goals.length })
  } catch (e) {
    return NextResponse.json({ error: 'Submission failed' }, { status: 500 })
  }
}
