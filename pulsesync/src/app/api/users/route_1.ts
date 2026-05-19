import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as any

  if (user.role === 'ADMIN') {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, title: true, avatar: true, hue: true, managerId: true, departmentId: true, department: { select: { name: true } }, manager: { select: { name: true } }, createdAt: true },
      orderBy: [{ role: 'asc' }, { name: 'asc' }],
    })
    return NextResponse.json(users)
  }

  if (user.role === 'MANAGER') {
    const reports = await prisma.user.findMany({
      where: { managerId: user.id },
      select: { id: true, name: true, email: true, role: true, title: true, avatar: true, hue: true, managerId: true, departmentId: true, department: { select: { name: true } } },
    })
    return NextResponse.json(reports)
  }

  return NextResponse.json([])
}
