// The AI function (`npm run test:ai`): the real code and the real local
// database, with a fake model so runs are free and repeatable.
//
// Known gaps, fixed with the past-conversations feature: plans aren't counted
// toward the daily cap, and deleting messages resets it. Don't add a test here
// that treats either as correct.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ChatEvent } from '../../src/lib/ai'
import { admin, createFamily, deleteFamilies, deleteStaleFamilies, type Family } from '../../src/lib/supabaseTestFamilies'
import { startAssistant } from './harness'

const marker = 'ai-assistant-test'
const DAILY_LIMIT = 2

let assistant: Awaited<ReturnType<typeof startAssistant>>
let familyA: Family
let familyB: Family

async function call(family: Family | null, body: object) {
  return send(family && (await family.client.auth.getSession()).data.session!.access_token, body)
}

function send(token: string | null, body: object) {
  return fetch(assistant.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body),
  })
}

/** Send a chat message and collect everything the parent's screen would receive. */
async function chat(family: Family, body: object = {}) {
  const response = await call(family, { mode: 'chat', message: 'Plan fractions', ...body })
  expect(response.status).toBe(200)
  const lines = (await response.text()).split('\n').filter((line) => line.startsWith('data: '))
  const events = lines.map((line) => JSON.parse(line.slice(6)) as ChatEvent)
  const start = events.find((event) => event.type === 'start')
  return { events, conversationId: start!.conversationId }
}

async function savedMessages(family: Family) {
  const { data } = await admin
    .from('ai_messages').select('role, content').eq('parent_id', family.id).order('created_at').throwOnError()
  return data
}

const today = () => new Date().toISOString().slice(0, 10)

beforeAll(async () => {
  await deleteStaleFamilies(marker)
  familyA = await createFamily(marker, 'a')
  familyB = await createFamily(marker, 'b')
  assistant = await startAssistant(DAILY_LIMIT)
})

afterAll(async () => {
  await assistant?.stop()
  await deleteFamilies(familyA, familyB)
})

beforeEach(async () => {
  assistant.model.requests.length = 0
  assistant.model.reply = { text: 'Fake reply' }
  await admin.from('ai_conversations').delete().in('parent_id', [familyA.id, familyB.id]).throwOnError()
})

describe('who can ask, and how much', () => {
  it.each(['chat', 'plan'])('refuses a signed-out %s request', async (mode) => {
    const response = await call(null, { mode, message: 'Hi', conversationId: crypto.randomUUID() })
    expect(response.status).toBe(401)
    expect(assistant.model.requests).toEqual([])
  })

  it.each([
    ['a made-up token', () => 'not-a-token'],
    ['the public key as a token', () => process.env.LOCAL_SUPABASE_PUBLISHABLE_KEY!],
  ])('refuses %s', async (_name, token) => {
    const response = await send(token(), { mode: 'chat', message: 'Hi' })
    expect(response.status).toBe(401)
    expect(assistant.model.requests).toEqual([])
  })

  it.each([
    ['an empty message', '   '],
    ['a message over 4,000 characters', 'x'.repeat(4001)],
  ])('refuses %s', async (_name, message) => {
    const response = await call(familyA, { mode: 'chat', message })
    expect(response.status).toBe(400)
    expect(assistant.model.requests).toEqual([])
    expect(await savedMessages(familyA)).toEqual([])
  })

  it('stops at the daily cap before calling the model, for that family only', async () => {
    for (let i = 0; i < DAILY_LIMIT; i++) await chat(familyA)
    expect(assistant.model.requests).toHaveLength(DAILY_LIMIT)

    const refused = await call(familyA, { mode: 'chat', message: 'One more' })
    expect(refused.status).toBe(429)
    expect((await refused.json()).error).toContain("today's limit")
    expect(assistant.model.requests).toHaveLength(DAILY_LIMIT)

    await chat(familyB)
  })
})

describe('what reaches the model', () => {
  it('sends the date, grade level and conversation, and drops anything else', async () => {
    const { conversationId } = await chat(familyA, {
      studentName: 'Zebulon',
      context: { gradeLevel: '4th grade', studentName: 'Zebulon', studentNote: 'I feel sad' },
    })
    await chat(familyA, { conversationId, message: 'Make it shorter', context: { name: 'Zebulon' } })

    const [first, second] = assistant.model.requests
    expect(first.messages).toEqual([
      { role: 'user', content: `<context>\nToday's date: ${today()}\nStudent grade level: 4th grade\n</context>\n\nPlan fractions` },
    ])
    expect(second.messages).toEqual([
      { role: 'user', content: 'Plan fractions' },
      { role: 'assistant', content: 'Fake reply' },
      { role: 'user', content: `<context>\nToday's date: ${today()}\n</context>\n\nMake it shorter` },
    ])
    // The whole request, in case something is added outside the messages.
    expect(JSON.stringify(assistant.model.requests)).not.toMatch(/Zebulon|I feel sad/)
  })

  it("never uses another family's conversation", async () => {
    const { conversationId } = await chat(familyB, { message: 'Our private plan' })
    const before = await savedMessages(familyB)
    assistant.model.requests.length = 0

    const chatResponse = await call(familyA, { mode: 'chat', message: 'What did they say?', conversationId })
    expect(chatResponse.status).toBe(500)
    const planResponse = await call(familyA, { mode: 'plan', conversationId })
    expect(planResponse.status).toBe(404)

    expect(assistant.model.requests).toEqual([])
    expect(await savedMessages(familyB)).toEqual(before)
    expect(await savedMessages(familyA)).toEqual([])
  })
})

describe('what comes back', () => {
  it('streams the reply and saves both sides', async () => {
    const { events, conversationId } = await chat(familyA)
    expect(events).toEqual([
      { type: 'start', conversationId },
      { type: 'text', text: 'Fake reply' },
      { type: 'done', sources: [] },
    ])
    expect(await savedMessages(familyA)).toEqual([
      { role: 'user', content: 'Plan fractions' },
      { role: 'assistant', content: 'Fake reply' },
    ])
  })

  it('turns a plan into assignments', async () => {
    const { conversationId } = await chat(familyA)
    const assignments = [{ title: 'Fraction strips', subject: 'Math', instructions: 'Make them.', due_in_days: 2, links: [] }]
    assistant.model.reply = { text: JSON.stringify({ assignments }) }
    const response = await call(familyA, { mode: 'plan', conversationId })
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ assignments })
  })

  it('shows a plain message when the model fails, and saves no reply', async () => {
    assistant.model.reply = { status: 400 }
    const { events } = await chat(familyA)
    expect(events.at(-1)).toEqual({ type: 'error', message: 'The assistant ran into a problem. Please try again.' })
    expect(await savedMessages(familyA)).toEqual([{ role: 'user', content: 'Plan fractions' }])
  })
})
