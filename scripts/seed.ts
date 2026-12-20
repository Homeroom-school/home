import { execFileSync } from 'node:child_process'
import { parseEnv } from 'node:util'
import { faker } from '@faker-js/faker'
import { createClient } from '@supabase/supabase-js'
import { addDays, toISODate } from '../src/lib/format'

const url = 'http://127.0.0.1:54321'
const emails = ['river@example.test', 'forest@example.test']
const marker = 'homeroom-local-v1'

function localClient() {
  const output = execFileSync('npx', ['--yes', 'supabase@3.6.0', 'status', '-o', 'env'], {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'],
  })
  const env = parseEnv(output)
  if (env.API_URL !== url || !env.SERVICE_ROLE_KEY) {
    throw new Error('Expected the local Homeroom API at ' + url)
  }
  return createClient(url, env.SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, redirect: 'error' }) },
  })
}

async function seed() {
  const db = localClient()
  const admin = db.auth.admin
  const parents = new Map<string, string>()
  for (let page = 1; ; page++) {
    const { data, error } = await admin.listUsers({ page, perPage: 100 })
    if (error) throw error
    for (const user of data.users) {
      if (!user.email || !emails.includes(user.email)) continue
      if (user.app_metadata.seed !== marker) {
        throw new Error('Existing non-seed account uses ' + user.email)
      }
      parents.set(user.email, user.id)
    }
    if (data.users.length < 100) break
  }

  const today = new Date()
  const tasks = [
    ['Math', 'Practice fractions'],
    ['Science', 'Sketch the water cycle'],
    ['Reading', 'Summarize a favorite chapter'],
  ]
  const statuses = ['todo', 'in_progress', 'submitted', 'needs_changes', 'verified']
  const insertMissing = { onConflict: 'id', ignoreDuplicates: true }

  for (const [family, email] of emails.entries()) {
    let parent_id = parents.get(email)
    if (!parent_id) {
      const { data, error } = await admin.createUser({
        email, password: 'Homeroom-local-42!', email_confirm: true, app_metadata: { seed: marker },
      })
      if (error) throw error
      parent_id = data.user.id
    }

    for (let child = 0; child < 2; child++) {
      const index = family * 2 + child
      faker.seed(42 + index)
      const student_id = faker.string.uuid()
      const linkId = faker.string.uuid()
      const assignments = tasks.map(([subject, title], i) => {
        const status = statuses[(index * tasks.length + i) % statuses.length]
        const reviewed = status === 'verified' || status === 'needs_changes'
        return {
          id: faker.string.uuid(), parent_id, student_id, title, subject, status,
          due_date: toISODate(addDays(today, [-2, 0, 3][i])),
          submitted_at: reviewed || status === 'submitted' ? addDays(today, -1).toISOString() : null,
          reviewed_at: reviewed ? today.toISOString() : null,
          parent_feedback: status === 'needs_changes' ? 'Add one more example.' : null,
        }
      })
      await db.from('students').upsert({
        id: student_id, parent_id, name: faker.person.firstName(),
        grade_level: ['3rd grade', '5th grade', '4th grade', '6th grade'][index],
        color: child ? 'amber' : 'iris',
      }, insertMissing).throwOnError()
      await db.from('assignments').upsert(assignments, insertMissing).throwOnError()
      await db.from('assignment_links').upsert({
        id: linkId, parent_id, assignment_id: assignments[0].id,
        label: 'Khan Academy', url: 'https://www.khanacademy.org/math/arithmetic',
      }, insertMissing).throwOnError()
    }
    console.log('Local family ready:', email)
  }
}

seed().catch(error => {
  console.error('Local seed failed:', error.message)
  process.exitCode = 1
})
