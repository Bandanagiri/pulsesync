import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const action = searchParams.get('action')
  const userId = searchParams.get('userId')
  const limit = parseInt(searchParams.get('limit') || '50')

  const logs = await prisma.auditLog.findMany({
    where: {
      ...(action ? { action: { contains: action, mode: 'insensitive' } } : {}),
      ...(userId ? { userId } : {}),
    },
    include: { user: { select: { name: true, avatar: true } } },
    orderBy: { timestamp: 'desc' },
    take: limit,
  })

  return NextResponse.json(logs)
}
