import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = z.object({ email: z.string().email(), password: z.string().min(4) }).safeParse(credentials)
        if (!parsed.success) return null
        const { email, password } = parsed.data
        const user = await prisma.user.findUnique({
          where: { email },
          include: { department: true },
        })
        if (!user) return null
        const valid = await bcrypt.compare(password, user.passwordHash)
        if (!valid) return null
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          title: user.title,
          avatar: user.avatar,
          hue: user.hue,
          departmentId: user.departmentId,
          departmentName: user.department?.name,
          managerId: user.managerId,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = (user as any).role
        token.title = (user as any).title
        token.avatar = (user as any).avatar
        token.hue = (user as any).hue
        token.departmentId = (user as any).departmentId
        token.departmentName = (user as any).departmentName
        token.managerId = (user as any).managerId
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string
        ;(session.user as any).role = token.role
        ;(session.user as any).title = token.title
        ;(session.user as any).avatar = token.avatar
        ;(session.user as any).hue = token.hue
        ;(session.user as any).departmentId = token.departmentId
        ;(session.user as any).departmentName = token.departmentName
        ;(session.user as any).managerId = token.managerId
      }
      return session
    },
  },
})
