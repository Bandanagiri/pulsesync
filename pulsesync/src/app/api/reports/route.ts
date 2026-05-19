import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { generateExcelReport, generateCSV } from '@/lib/export'
import { calcProgressScore } from '@/lib/scoring'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any
  if (user.role !== 'ADMIN' && user.role !== 'MANAGER') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const format = searchParams.get('format') || 'json'
  const dept = searchParams.get('dept')
  const status = searchParams.get('status')

  try {
    let employeeWhere: any = { role: 'EMPLOYEE' }
    if (user.role === 'MANAGER') {
      const reports = await prisma.user.findMany({ where: { managerId: user.id }, select: { id: true } })
      employeeWhere.id = { in: reports.map(r => r.id) }
    }
    if (dept) {
      employeeWhere.department = { name: dept }
    }

    const employees = await prisma.user.findMany({
      where: employeeWhere,
      include: {
        department: true,
        goals: {
          where: status ? { status: status as any } : undefined,
          include: { checkIns: true },
        },
      },
    })

    const rows = employees.flatMap(emp =>
      emp.goals.map(goal => {
        const q1 = goal.checkIns.find(c => c.cyclePhase === 'Q1')
        const q2 = goal.checkIns.find(c => c.cyclePhase === 'Q2')
        const q3 = goal.checkIns.find(c => c.cyclePhase === 'Q3')
        const q4 = goal.checkIns.find(c => c.cyclePhase === 'Q4')
        const latestCI = q4 || q3 || q2 || q1
        const score = latestCI?.actualAchievement != null
          ? calcProgressScore(goal.uom as any, goal.target, latestCI.actualAchievement)
          : null
        return {
          employee: emp.name,
          department: emp.department?.name || '—',
          title: goal.title,
          thrustArea: goal.thrustArea,
          uom: goal.uom,
          target: goal.target,
          q1Actual: q1?.actualAchievement ?? '—',
          q2Actual: q2?.actualAchievement ?? '—',
          q3Actual: q3?.actualAchievement ?? '—',
          q4Actual: q4?.actualAchievement ?? '—',
          score: score != null ? `${score.toFixed(1)}%` : '—',
          status: goal.status,
        }
      })
    )

    if (format === 'excel') {
      const buffer = await generateExcelReport(rows)
      return new NextResponse(buffer, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': 'attachment; filename="PulseSync_Report.xlsx"',
        },
      })
    }

    if (format === 'csv') {
      const csv = generateCSV(rows)
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': 'attachment; filename="PulseSync_Report.csv"',
        },
      })
    }

    return NextResponse.json(rows)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 })
  }
}
