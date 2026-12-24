// Editing assignments and students against the local Supabase database
// (`npm run test:supabase`). Demo mode has no transactions, constraints or
// row-level security, so these are the tests that prove an edit saves
// completely or not at all, and never crosses families.
//
// Every edit goes through `createSupabaseApi`, signed in as a throwaway family
// with the browser key. The admin client only reads rows back and cleans up.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createSupabaseApi } from './api.supabase'
import { admin, createFamily, deleteFamilies, deleteStaleFamilies, signedOutClient, whileSaving, type Family } from './supabaseTestFamilies'
import type { Api, Assignment, AssignmentDetails, AssignmentStatus, Student } from './types'

const marker = 'edit-records-test'
const MISSING = '00000000-0000-4000-8000-000000000000'

let familyA: Family
let familyB: Family
let apiA: Api
let apiB: Api
let maya: Student
let theo: Student
let assignment: Assignment

/** The assignment and its links exactly as stored, including ids and timestamps. */
async function stored(id: string) {
  const { data } = await admin
    .from('assignments')
    .select('*, links:assignment_links(*)')
    .eq('id', id)
    .order('position', { referencedTable: 'assignment_links' })
    .single()
    .throwOnError()
  return data
}

/** The error an edit fails with, or null if it wrongly succeeds. */
const failure = (work: Promise<void>) => work.then(() => null, (error: { message: string }) => error)

const details = (changes: Partial<AssignmentDetails> = {}): AssignmentDetails => ({
  student_id: maya.id,
  title: 'Fractions practice 2',
  subject: 'Science',
  instructions: null,
  due_date: '2027-01-15',
  links: [
    { label: '', url: 'https://example.com/new-first' },
    { label: 'Second', url: 'https://example.com/new-second' },
    { label: 'Third', url: 'https://example.com/new-third' },
  ],
  ...changes,
})

/** Walk the assignment to a status the way the app does, so the review dates are real. */
async function moveTo(status: AssignmentStatus) {
  if (status === 'todo') return
  if (status === 'in_progress') return apiA.updateAssignment(assignment.id, { status }, maya.id)
  await apiA.updateAssignment(assignment.id, { status: 'submitted', student_note: 'I did all ten' }, maya.id)
  if (status !== 'submitted') {
    await apiA.updateAssignment(assignment.id, { status, parent_feedback: 'Nice work' })
  }
}

beforeAll(async () => {
  await deleteStaleFamilies(marker)
  familyA = await createFamily(marker, 'a')
  familyB = await createFamily(marker, 'b')
  apiA = createSupabaseApi(familyA.client)
  apiB = createSupabaseApi(familyB.client)
})

afterAll(async () => {
  await deleteFamilies(familyA, familyB)
})

beforeEach(async () => {
  // Deleting a student also deletes their assignments and links.
  await admin.from('students').delete().in('parent_id', [familyA.id, familyB.id]).throwOnError()
  await apiA.createStudent({ name: 'Maya', grade_level: '4th grade', color: 'iris' })
  await apiA.createStudent({ name: 'Theo', grade_level: null, color: 'amber' })
  ;[maya, theo] = await apiA.listStudents()
  await apiA.createAssignments([{
    student_id: maya.id,
    title: 'Fractions practise',
    subject: 'Math',
    instructions: 'Do all ten problems.',
    due_date: '2027-01-10',
    links: [
      { label: 'Khan Academy', url: 'https://example.com/old-first' },
      { label: 'Worksheet', url: 'https://example.com/old-second' },
    ],
  }])
  ;[assignment] = await apiA.listAssignments()
})

describe('editing an assignment (local Supabase)', () => {
  it.each<AssignmentStatus>(['todo', 'in_progress', 'submitted', 'needs_changes', 'verified'])(
    'replaces the details and links of a %s assignment and keeps everything else',
    async (status) => {
      await moveTo(status)
      const before = await stored(assignment.id)
      expect(before.status).toBe(status)

      await apiA.updateAssignmentDetails(assignment.id, details())

      const { links, ...after } = await stored(assignment.id)
      const { links: _, ...unchanged } = before
      expect(after).toEqual({
        ...unchanged, title: 'Fractions practice 2', subject: 'Science', instructions: null, due_date: '2027-01-15',
      })
      expect(links).toMatchObject([
        { label: null, url: 'https://example.com/new-first', position: 0, parent_id: familyA.id },
        { label: 'Second', url: 'https://example.com/new-second', position: 1, parent_id: familyA.id },
        { label: 'Third', url: 'https://example.com/new-third', position: 2, parent_id: familyA.id },
      ])
      expect(links).toHaveLength(3)
    },
  )

  it('can clear the due date and every link', async () => {
    await apiA.updateAssignmentDetails(assignment.id, details({ due_date: null, links: [] }))
    expect(await stored(assignment.id)).toMatchObject({ due_date: null, links: [] })
  })

  // Each of these is refused at a different step, so check the Postgres error
  // code too: a test that failed for some other reason would prove nothing.
  it.each<[string, string, () => Partial<AssignmentDetails>]>([
    ['one link is rejected', '23514', () => ({
      links: [{ label: 'Good', url: 'https://example.com/good' }, { label: 'Bad', url: 'javascript:alert(1)' }],
    })],
    ['a link has no address', '23502', () => ({ links: [{ label: 'Bad' }] as AssignmentDetails['links'] })],
    ['the links are missing', 'P0001', () => ({ links: null as unknown as AssignmentDetails['links'] })],
    ['the title is too long', '23514', () => ({ title: 'x'.repeat(201) })],
    ['the title is empty', '23514', () => ({ title: '' })],
    ['the student does not exist', '23503', () => ({ student_id: MISSING })],
  ])('changes nothing when %s', async (_, code, changes) => {
    const before = await stored(assignment.id)
    const error = await failure(apiA.updateAssignmentDetails(assignment.id, details(changes())))
    expect(await stored(assignment.id)).toEqual(before)
    expect(error).toMatchObject({ code })
  })

  it('moves to another student while it is to do', async () => {
    await apiA.updateAssignmentDetails(assignment.id, details({ student_id: theo.id }))
    expect((await stored(assignment.id)).student_id).toBe(theo.id)
  })

  it.each<AssignmentStatus>(['in_progress', 'submitted', 'needs_changes', 'verified'])(
    'refuses to move a %s assignment to another student, and changes nothing',
    async (status) => {
      await moveTo(status)
      const before = await stored(assignment.id)
      const error = await failure(apiA.updateAssignmentDetails(assignment.id, details({ student_id: theo.id })))
      expect(await stored(assignment.id)).toEqual(before)
      expect(error?.message).toBe('Started work cannot move to another student')
    },
  )

  it('refuses to move an assignment the student is submitting at that moment', async () => {
    const error = await whileSaving(
      `update public.assignments set status = 'submitted', student_note = 'Done!' where id = '${assignment.id}'`,
      () => failure(apiA.updateAssignmentDetails(assignment.id, details({ student_id: theo.id }))),
    )
    expect(await stored(assignment.id)).toMatchObject({
      student_id: maya.id, title: 'Fractions practise', status: 'submitted', student_note: 'Done!',
    })
    expect(error?.message).toBe('Started work cannot move to another student')
  })

  it("refuses a submission from a student's page that was open before the assignment moved", async () => {
    await apiA.updateAssignmentDetails(assignment.id, details({ student_id: theo.id }))
    const moved = await stored(assignment.id)
    const error = await failure(
      apiA.updateAssignment(assignment.id, { status: 'submitted', student_note: "Maya's note" }, maya.id),
    )
    expect(await stored(assignment.id)).toEqual(moved)
    expect(error).not.toBeNull()
  })

  it('refuses a submission sent while the assignment is being moved', async () => {
    const error = await whileSaving(
      `update public.assignments set student_id = '${theo.id}' where id = '${assignment.id}'`,
      () => failure(apiA.updateAssignment(assignment.id, { status: 'submitted', student_note: "Maya's note" }, maya.id)),
    )
    expect(await stored(assignment.id)).toMatchObject({ student_id: theo.id, status: 'todo', student_note: null })
    expect(error).not.toBeNull()
  })

  it('fails when the assignment was deleted in another tab', async () => {
    await apiA.deleteAssignment(assignment.id)
    const error = await failure(apiA.updateAssignmentDetails(assignment.id, details()))
    expect(error?.message).toBe('Assignment not found')
  })

  it("refuses another family's assignment, and changes nothing", async () => {
    const before = await stored(assignment.id)
    const error = await failure(apiB.updateAssignmentDetails(assignment.id, details()))
    expect(await stored(assignment.id)).toEqual(before)
    expect(error?.message).toBe('Assignment not found')
  })

  it("refuses to move an assignment to another family's student, and changes nothing", async () => {
    await apiB.createStudent({ name: 'Nora', grade_level: null, color: 'mint' })
    const [nora] = await apiB.listStudents()
    const before = await stored(assignment.id)
    const error = await failure(apiA.updateAssignmentDetails(assignment.id, details({ student_id: nora.id })))
    expect(await stored(assignment.id)).toEqual(before)
    expect(error).toMatchObject({ code: '23503' }) // the composite foreign key
    expect(await apiB.listAssignments()).toEqual([])
  })

  it('refuses a signed-out visitor', async () => {
    const before = await stored(assignment.id)
    const error = await failure(createSupabaseApi(signedOutClient()).updateAssignmentDetails(assignment.id, details()))
    expect(await stored(assignment.id)).toEqual(before)
    expect(error).toMatchObject({ code: '42501' }) // permission denied
  })
})

describe('editing a student (local Supabase)', () => {
  const edited = { name: 'Maia', grade_level: '5th grade', color: 'plum' }

  it('changes the name, grade and color, and leaves their assignments alone', async () => {
    const before = await stored(assignment.id)
    await apiA.updateStudent(maya.id, edited)
    expect(await apiA.listStudents()).toEqual([{ ...maya, ...edited }, theo])
    expect(await stored(assignment.id)).toEqual(before)
  })

  it('can clear the grade', async () => {
    await apiA.updateStudent(maya.id, { ...edited, grade_level: null })
    expect((await apiA.listStudents())[0].grade_level).toBeNull()
  })

  it.each([['empty', ''], ['too long', 'x'.repeat(81)]])('changes nothing when the name is %s', async (_, name) => {
    const error = await failure(apiA.updateStudent(maya.id, { ...edited, name }))
    expect(await apiA.listStudents()).toEqual([maya, theo])
    expect(error).not.toBeNull()
  })

  it('fails when the student no longer exists', async () => {
    expect(await failure(apiA.updateStudent(MISSING, edited))).not.toBeNull()
  })

  it("refuses another family's student, and changes nothing", async () => {
    const error = await failure(apiB.updateStudent(maya.id, edited))
    expect(await apiA.listStudents()).toEqual([maya, theo])
    expect(error).not.toBeNull()
  })
})
