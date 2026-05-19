import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { analyzeGoalSMART, generateQuarterlySummary } from '@/lib/ai'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any

  try {
    const body = await req.json()
    const { type } = body

    if (type === 'smart') {
      const { goalId, title, description, uom, target, thrustArea } = body
      const result = await analyzeGoalSMART({ title, description, uom, target, thrustArea })

      // Save insight to DB
      if (goalId) {
        await prisma.aIInsight.create({
          data: {
            goalId, userId: user.id, insightType: 'SMART_SCORE',
            score: result.smartScore, feedback: result as any,
          },
        })
        await prisma.goal.update({ where: { id: goalId }, data: {} }) // touch updatedAt
      }

      return NextResponse.json(result)
    }

    if (type === 'summary') {
      const { employeeName, quarter, goals, avgMood } = body
      const summary = await generateQuarterlySummary({ employeeName, quarter, goals, avgMood })
      return NextResponse.json({ summary })
    }

    return NextResponse.json({ error: 'Unknown AI type' }, { status: 400 })
  } catch (e: any) {
    console.error('AI error:', e)
    return NextResponse.json({ error: 'AI request failed', details: e.message }, { status: 500 })
  }
}
