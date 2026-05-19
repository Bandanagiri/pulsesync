import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { Avatar, Card, Chip, SectionHead } from '@/components/ui'

export default async function UsersPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const user = session.user as any
  if (user.role !== 'ADMIN') redirect('/dashboard')

  const users = await prisma.user.findMany({
    include: { department: true, manager: { select: { name: true } }, _count: { select: { goals: true } } },
    orderBy: [{ role: 'asc' }, { name: 'asc' }],
  })

  const depts = [...new Set(users.map(u => u.department?.name).filter(Boolean))] as string[]
  const roleColor = (r: string) => r === 'ADMIN' ? '#f43f5e' : r === 'MANAGER' ? '#14b8a6' : '#6366f1'

  return (
    <div className="anim">
      <SectionHead title="Org Hierarchy" sub={`${users.length} users · ${depts.length} departments`} />
      {depts.map(dept => (
        <Card key={dept} style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 17, color: '#fff', marginBottom: 16 }}>{dept}</div>
          <table>
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Title</th><th>Goals</th><th>Reports To</th></tr>
            </thead>
            <tbody>
              {users.filter(u => u.department?.name === dept).map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar user={{ avatar: u.avatar, name: u.name, hue: u.hue }} size={30} />
                      <span style={{ fontWeight: 600, color: '#e8e8ff', fontSize: 13 }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ fontFamily: 'Fira Code,monospace', fontSize: 11.5, color: '#505078' }}>{u.email}</td>
                  <td><Chip color={roleColor(u.role)} size="xs">{u.role}</Chip></td>
                  <td style={{ color: '#9898c8', fontSize: 12.5 }}>{u.title || '—'}</td>
                  <td style={{ color: '#9898c8' }}>{u._count.goals || '—'}</td>
                  <td style={{ color: '#505078', fontSize: 12.5 }}>{u.manager?.name || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ))}
    </div>
  )
}
