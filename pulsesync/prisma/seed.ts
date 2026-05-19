import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Departments
  const depts = await Promise.all([
    prisma.department.upsert({ where: { name: 'Engineering' }, update: {}, create: { name: 'Engineering' } }),
    prisma.department.upsert({ where: { name: 'Sales' }, update: {}, create: { name: 'Sales' } }),
    prisma.department.upsert({ where: { name: 'Operations' }, update: {}, create: { name: 'Operations' } }),
    prisma.department.upsert({ where: { name: 'HR' }, update: {}, create: { name: 'HR' } }),
  ])
  const [eng, sales, ops, hr] = depts

  const hash = (p: string) => bcrypt.hashSync(p, 10)

  // Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@pulsesync.ai' },
    update: {},
    create: { name: 'Riya Sharma', email: 'admin@pulsesync.ai', passwordHash: hash('admin123'), role: 'ADMIN', title: 'HR Administrator', avatar: 'RS', hue: '#f43f5e', departmentId: hr.id },
  })

  // Managers
  const mgrEng = await prisma.user.upsert({
    where: { email: 'david@pulsesync.ai' },
    update: {},
    create: { name: 'David Kim', email: 'david@pulsesync.ai', passwordHash: hash('david123'), role: 'MANAGER', title: 'Engineering Manager', avatar: 'DK', hue: '#10b981', departmentId: eng.id, managerId: admin.id },
  })
  const mgrSales = await prisma.user.upsert({
    where: { email: 'sara@pulsesync.ai' },
    update: {},
    create: { name: 'Sara Mehta', email: 'sara@pulsesync.ai', passwordHash: hash('sara123'), role: 'MANAGER', title: 'Sales Manager', avatar: 'SM', hue: '#f59e0b', departmentId: sales.id, managerId: admin.id },
  })
  const mgrOps = await prisma.user.upsert({
    where: { email: 'james@pulsesync.ai' },
    update: {},
    create: { name: 'James Osei', email: 'james@pulsesync.ai', passwordHash: hash('james123'), role: 'MANAGER', title: 'Operations Manager', avatar: 'JO', hue: '#38bdf8', departmentId: ops.id, managerId: admin.id },
  })

  // Employees
  const alice = await prisma.user.upsert({
    where: { email: 'alice@pulsesync.ai' },
    update: {},
    create: { name: 'Alice Chen', email: 'alice@pulsesync.ai', passwordHash: hash('alice123'), role: 'EMPLOYEE', title: 'Senior Engineer', avatar: 'AC', hue: '#6366f1', departmentId: eng.id, managerId: mgrEng.id },
  })
  const bob = await prisma.user.upsert({
    where: { email: 'bob@pulsesync.ai' },
    update: {},
    create: { name: 'Bob Rajan', email: 'bob@pulsesync.ai', passwordHash: hash('bob123'), role: 'EMPLOYEE', title: 'Account Executive', avatar: 'BR', hue: '#14b8a6', departmentId: sales.id, managerId: mgrSales.id },
  })
  const priya = await prisma.user.upsert({
    where: { email: 'priya@pulsesync.ai' },
    update: {},
    create: { name: 'Priya Nair', email: 'priya@pulsesync.ai', passwordHash: hash('priya123'), role: 'EMPLOYEE', title: 'Operations Analyst', avatar: 'PN', hue: '#d946ef', departmentId: ops.id, managerId: mgrOps.id },
  })
  const vikram = await prisma.user.upsert({
    where: { email: 'vikram@pulsesync.ai' },
    update: {},
    create: { name: 'Vikram Patel', email: 'vikram@pulsesync.ai', passwordHash: hash('vikram123'), role: 'EMPLOYEE', title: 'Full-Stack Developer', avatar: 'VP', hue: '#8b5cf6', departmentId: eng.id, managerId: mgrEng.id },
  })
  const lena = await prisma.user.upsert({
    where: { email: 'lena@pulsesync.ai' },
    update: {},
    create: { name: 'Lena Kovacs', email: 'lena@pulsesync.ai', passwordHash: hash('lena123'), role: 'EMPLOYEE', title: 'Sales Specialist', avatar: 'LK', hue: '#a5b4fc', departmentId: sales.id, managerId: mgrSales.id },
  })

  // Goal Cycle
  const cycle = await prisma.goalCycle.upsert({
    where: { id: 'cycle-2025' },
    update: {},
    create: { id: 'cycle-2025', name: 'FY 2025-26', year: 2025, phase: 'Q2', windowOpen: new Date('2025-10-01'), windowClose: new Date('2025-10-31'), isActive: true },
  })

  // Goals for Alice
  const g1 = await prisma.goal.create({ data: { title: 'Increase API throughput by 40%', description: 'Optimize backend APIs to handle 40% more req/s via async processing and Redis caching', thrustArea: 'Revenue Growth', uom: 'NUMERIC_MIN', target: 140, weightage: 30, status: 'APPROVED', employeeId: alice.id, cycleId: cycle.id } })
  const g2 = await prisma.goal.create({ data: { title: 'Drive critical bug count to zero', description: 'Eliminate all P0/P1 defects before Q4 production release through improved test pipelines', thrustArea: 'Product Quality', uom: 'ZERO', target: 0, weightage: 25, status: 'APPROVED', employeeId: alice.id, cycleId: cycle.id } })
  const g3 = await prisma.goal.create({ data: { title: 'Complete 5 leadership modules', description: 'Finish all 5 modules of the Leadership Accelerator program by December 31', thrustArea: 'People & Culture', uom: 'NUMERIC_MIN', target: 5, weightage: 20, status: 'APPROVED', employeeId: alice.id, cycleId: cycle.id } })
  const g4 = await prisma.goal.create({ data: { title: 'Migrate 3 services to microservices', description: 'Refactor legacy monolith into scalable microservices for 3 core business domains', thrustArea: 'Digital Transformation', uom: 'NUMERIC_MIN', target: 3, weightage: 25, status: 'APPROVED', employeeId: alice.id, cycleId: cycle.id } })

  // Goals for Bob
  const g5 = await prisma.goal.create({ data: { title: 'Achieve ₹50L quarterly sales', description: 'Close enterprise deals to achieve ₹50 lakh in quarterly recurring revenue', thrustArea: 'Revenue Growth', uom: 'NUMERIC_MIN', target: 5000000, weightage: 40, status: 'APPROVED', employeeId: bob.id, cycleId: cycle.id } })
  const g6 = await prisma.goal.create({ data: { title: 'Maintain NPS above 70', description: 'Ensure customer NPS stays ≥70 through proactive engagement', thrustArea: 'Customer Success', uom: 'NUMERIC_MIN', target: 70, weightage: 35, status: 'APPROVED', employeeId: bob.id, cycleId: cycle.id } })
  const g7 = await prisma.goal.create({ data: { title: 'Onboard 5 enterprise accounts', description: 'Successfully activate 5 net-new enterprise-tier accounts', thrustArea: 'People & Culture', uom: 'NUMERIC_MIN', target: 5, weightage: 25, status: 'APPROVED', employeeId: bob.id, cycleId: cycle.id } })

  // Goals for Priya (submitted, not yet approved)
  await prisma.goal.create({ data: { title: 'Reduce process TAT by 30%', description: 'Cut average turnaround time from 5 days to 3.5 days via workflow automation', thrustArea: 'Operational Efficiency', uom: 'NUMERIC_MAX', target: 3.5, weightage: 35, status: 'SUBMITTED', employeeId: priya.id, cycleId: cycle.id } })
  await prisma.goal.create({ data: { title: 'Zero workplace safety incidents', description: 'Maintain zero recordable safety incidents across all operational facilities', thrustArea: 'Safety & Compliance', uom: 'ZERO', target: 0, weightage: 30, status: 'SUBMITTED', employeeId: priya.id, cycleId: cycle.id } })
  await prisma.goal.create({ data: { title: 'Automate 4 manual workflows', description: 'Digitize 4 paper-based operational workflows into the ERP system', thrustArea: 'Digital Transformation', uom: 'NUMERIC_MIN', target: 4, weightage: 35, status: 'SUBMITTED', employeeId: priya.id, cycleId: cycle.id } })

  // Goals for Vikram
  const g11 = await prisma.goal.create({ data: { title: 'Achieve 95% test coverage', description: 'Bring unit + integration test coverage to 95% across critical services', thrustArea: 'Product Quality', uom: 'NUMERIC_MIN', target: 95, weightage: 35, status: 'APPROVED', employeeId: vikram.id, cycleId: cycle.id } })
  const g12 = await prisma.goal.create({ data: { title: 'Ship 2 AI-powered features', description: 'Design, build and release 2 AI-enhanced product features', thrustArea: 'Innovation & R&D', uom: 'NUMERIC_MIN', target: 2, weightage: 40, status: 'APPROVED', employeeId: vikram.id, cycleId: cycle.id } })
  await prisma.goal.create({ data: { title: 'Mentor 3 junior engineers', description: 'Provide structured mentorship to 3 junior engineers with weekly 1:1s', thrustArea: 'People & Culture', uom: 'NUMERIC_MIN', target: 3, weightage: 25, status: 'APPROVED', employeeId: vikram.id, cycleId: cycle.id } })

  // Goals for Lena
  const g14 = await prisma.goal.create({ data: { title: 'Drive ₹30L upsell revenue', description: 'Identify and close upsell opportunities within existing enterprise accounts', thrustArea: 'Revenue Growth', uom: 'NUMERIC_MIN', target: 3000000, weightage: 45, status: 'APPROVED', employeeId: lena.id, cycleId: cycle.id } })
  await prisma.goal.create({ data: { title: 'Achieve 95% renewal rate', description: 'Ensure 95% of enterprise contracts renew with no downgrade in ARR', thrustArea: 'Customer Success', uom: 'NUMERIC_MIN', target: 95, weightage: 30, status: 'APPROVED', employeeId: lena.id, cycleId: cycle.id } })
  await prisma.goal.create({ data: { title: 'CRM adoption to 100%', description: 'Migrate 100% of customer touchpoints into the Salesforce CRM instance', thrustArea: 'Digital Transformation', uom: 'NUMERIC_MIN', target: 100, weightage: 25, status: 'APPROVED', employeeId: lena.id, cycleId: cycle.id } })

  // Check-ins Q1
  const q1checkins = [
    { goalId: g1.id, cyclePhase: 'Q1', plannedTarget: 110, actualAchievement: 118, status: 'ON_TRACK' as const, progressScore: 84.3, moodRating: 4 },
    { goalId: g2.id, cyclePhase: 'Q1', plannedTarget: 0, actualAchievement: 0, status: 'COMPLETED' as const, progressScore: 100, moodRating: 5 },
    { goalId: g3.id, cyclePhase: 'Q1', plannedTarget: 2, actualAchievement: 2, status: 'ON_TRACK' as const, progressScore: 100, moodRating: 3 },
    { goalId: g4.id, cyclePhase: 'Q1', plannedTarget: 1, actualAchievement: 1, status: 'ON_TRACK' as const, progressScore: 100, moodRating: 4 },
    { goalId: g5.id, cyclePhase: 'Q1', plannedTarget: 3500000, actualAchievement: 3800000, status: 'ON_TRACK' as const, progressScore: 76, moodRating: 5 },
    { goalId: g6.id, cyclePhase: 'Q1', plannedTarget: 68, actualAchievement: 72, status: 'COMPLETED' as const, progressScore: 100, moodRating: 4 },
    { goalId: g7.id, cyclePhase: 'Q1', plannedTarget: 2, actualAchievement: 2, status: 'ON_TRACK' as const, progressScore: 100, moodRating: 4 },
    { goalId: g11.id, cyclePhase: 'Q1', plannedTarget: 80, actualAchievement: 84, status: 'ON_TRACK' as const, progressScore: 88.4, moodRating: 4 },
    { goalId: g12.id, cyclePhase: 'Q1', plannedTarget: 1, actualAchievement: 1, status: 'ON_TRACK' as const, progressScore: 100, moodRating: 5 },
    { goalId: g14.id, cyclePhase: 'Q1', plannedTarget: 2000000, actualAchievement: 2200000, status: 'ON_TRACK' as const, progressScore: 73.3, moodRating: 4 },
  ]

  // Check-ins Q2
  const q2checkins = [
    { goalId: g1.id, cyclePhase: 'Q2', plannedTarget: 128, actualAchievement: 131, status: 'ON_TRACK' as const, progressScore: 93.6, moodRating: 5 },
    { goalId: g2.id, cyclePhase: 'Q2', plannedTarget: 0, actualAchievement: 0, status: 'COMPLETED' as const, progressScore: 100, moodRating: 5 },
    { goalId: g3.id, cyclePhase: 'Q2', plannedTarget: 4, actualAchievement: 3, status: 'ON_TRACK' as const, progressScore: 75, moodRating: 3 },
    { goalId: g4.id, cyclePhase: 'Q2', plannedTarget: 2, actualAchievement: 2, status: 'ON_TRACK' as const, progressScore: 100, moodRating: 4 },
    { goalId: g5.id, cyclePhase: 'Q2', plannedTarget: 4500000, actualAchievement: 4200000, status: 'ON_TRACK' as const, progressScore: 84, moodRating: 4 },
    { goalId: g6.id, cyclePhase: 'Q2', plannedTarget: 70, actualAchievement: 74, status: 'COMPLETED' as const, progressScore: 100, moodRating: 5 },
    { goalId: g7.id, cyclePhase: 'Q2', plannedTarget: 4, actualAchievement: 3, status: 'ON_TRACK' as const, progressScore: 75, moodRating: 3 },
    { goalId: g11.id, cyclePhase: 'Q2', plannedTarget: 90, actualAchievement: 92, status: 'ON_TRACK' as const, progressScore: 96.8, moodRating: 5 },
    { goalId: g12.id, cyclePhase: 'Q2', plannedTarget: 2, actualAchievement: 2, status: 'COMPLETED' as const, progressScore: 100, moodRating: 5 },
    { goalId: g14.id, cyclePhase: 'Q2', plannedTarget: 2800000, actualAchievement: 2600000, status: 'ON_TRACK' as const, progressScore: 86.7, moodRating: 4 },
  ]

  for (const ci of [...q1checkins, ...q2checkins]) {
    await prisma.checkIn.create({ data: { ...ci, checkedInAt: new Date() } })
  }

  // Goal Approvals
  await prisma.goalApproval.createMany({
    data: [
      { goalId: g1.id, managerId: mgrEng.id, action: 'APPROVED', comment: 'Strong target. Proceed.' },
      { goalId: g2.id, managerId: mgrEng.id, action: 'APPROVED', comment: 'Critical priority goal. Approved.' },
      { goalId: g3.id, managerId: mgrEng.id, action: 'APPROVED', editedTarget: 5, comment: 'Updated target from 4 to 5 modules.' },
      { goalId: g4.id, managerId: mgrEng.id, action: 'APPROVED', comment: 'Well scoped. Good to go.' },
    ]
  })

  // Audit Logs
  await prisma.auditLog.createMany({
    data: [
      { entityType: 'Goal', entityId: g1.id, userId: admin.id, action: 'GOAL_UNLOCKED', oldValue: { status: 'LOCKED' }, newValue: { status: 'APPROVED' }, goalId: g1.id },
      { entityType: 'Goal', entityId: g3.id, userId: mgrEng.id, action: 'TARGET_EDITED', oldValue: { target: 4 }, newValue: { target: 5 }, goalId: g3.id },
      { entityType: 'GoalCycle', entityId: cycle.id, userId: admin.id, action: 'WINDOW_OVERRIDE', oldValue: { windowClose: '2025-07-31' }, newValue: { windowClose: '2025-08-05' } },
      { entityType: 'Goal', entityId: g4.id, userId: mgrEng.id, action: 'WEIGHTAGE_EDITED', oldValue: { weightage: 20 }, newValue: { weightage: 25 }, goalId: g4.id },
    ]
  })

  // Escalations
  await prisma.escalation.createMany({
    data: [
      { type: 'APPROVAL', userId: priya.id, currentLevel: 'MANAGER', status: 'OPEN' },
      { type: 'GOAL_SUBMISSION', userId: lena.id, currentLevel: 'EMPLOYEE', resolvedAt: new Date('2025-05-12'), status: 'RESOLVED' },
    ]
  })

  console.log('✅ Seed complete!')
  console.log('\nDemo accounts:')
  console.log('  admin@pulsesync.ai / admin123')
  console.log('  david@pulsesync.ai / david123  (Manager - Eng)')
  console.log('  alice@pulsesync.ai / alice123   (Employee - Eng)')
  console.log('  sara@pulsesync.ai  / sara123   (Manager - Sales)')
  console.log('  bob@pulsesync.ai   / bob123    (Employee - Sales)')
}

main().catch(e => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
