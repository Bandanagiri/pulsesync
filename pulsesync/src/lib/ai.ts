import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export interface SmartAnalysis {
  smartScore: number
  breakdown: {
    specific: number
    measurable: number
    achievable: number
    relevant: number
    timeBound: number
  }
  suggestions: string[]
  strengths: string[]
}

export async function analyzeGoalSMART(goal: {
  title: string
  description?: string | null
  uom: string
  target: number
  thrustArea: string
}): Promise<SmartAnalysis> {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    system: 'You are a performance management expert. Evaluate goals against SMART criteria. Respond ONLY with valid compact JSON — no markdown, no explanation, no backticks.',
    messages: [{
      role: 'user',
      content: `Evaluate this goal: Title: "${goal.title}". Description: "${goal.description || 'Not provided'}". Thrust Area: "${goal.thrustArea}". UoM: "${goal.uom}". Target: "${goal.target}". Return exactly: {"smartScore":0-100,"breakdown":{"specific":0-100,"measurable":0-100,"achievable":0-100,"relevant":0-100,"timeBound":0-100},"suggestions":["...","...","..."],"strengths":["...","..."]}`,
    }],
  })
  const text = message.content.find(b => b.type === 'text')?.text || '{}'
  return JSON.parse(text.replace(/```json|```/g, '').trim())
}

export async function generateQuarterlySummary(params: {
  employeeName: string
  quarter: string
  goals: Array<{ title: string; target: number; actual: number; score: string; status: string }>
  avgMood: number
}): Promise<string> {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 700,
    messages: [{
      role: 'user',
      content: `Write a 2-paragraph professional ${params.quarter} performance check-in summary for manager review. Employee: ${params.employeeName}. Average mood: ${params.avgMood}/5. Goals data: ${JSON.stringify(params.goals)}. Tone: constructive, data-driven, forward-looking, warm. No headers, flowing paragraphs only.`,
    }],
  })
  return message.content.find(b => b.type === 'text')?.text || ''
}

export async function predictGoalHealth(params: {
  goalTitle: string
  q1Score?: number
  q2Score?: number
}): Promise<{ healthScore: number; prediction: string; risk: string }> {
  const scores = [params.q1Score, params.q2Score].filter(Boolean) as number[]
  if (scores.length === 0) return { healthScore: 50, prediction: 'Insufficient data', risk: 'Unknown' }
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length
  const trend = scores.length > 1 ? scores[scores.length - 1] - scores[0] : 0
  const projected = Math.min(100, avg + trend * 0.5)
  const risk = projected >= 80 ? 'Low' : projected >= 60 ? 'Medium' : 'High'
  return {
    healthScore: Math.round(projected),
    prediction: `Based on Q${scores.length} trajectory, projected Q4 completion is ${Math.round(projected)}%`,
    risk,
  }
}
