import { beforeEach, describe, expect, it } from 'vitest'
import { createDemoApi } from './api.demo'
import type { AssignmentDetails, AssignmentStatus } from './types'

describe('createDemoApi', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('seeds sample data on first load and persists across instances', async () => {
    const api = createDemoApi()
    const students = await api.listStudents()
    const assignments = await api.listAssignments()

    expect(students.length).toBeGreaterThanOrEqual(2)
    expect(assignments.length).toBeGreaterThan(0)

    await api.createStudent({ name: 'Nora', grade_level: '3rd grade', color: 'sage' })

    const reloaded = createDemoApi()
    const reloadedStudents = await reloaded.listStudents()
    expect(reloadedStudents.some((s) => s.name === 'Nora' && s.grade_level === '3rd grade')).toBe(true)
  })

  it('creates assignments with ordered links and sorts null due dates last', async () => {
    const api = createDemoApi()
    const [student] = await api.listStudents()

    await api.createAssignments([
      {
        student_id: student.id,
        title: 'Undated reading log',
        subject: 'Reading',
        due_date: null,
        links: [
          { label: '', url: 'https://example.com/first' },
          { label: 'Second', url: 'https://example.com/second' },
        ],
      },
      {
        student_id: student.id,
        title: 'Earliest task',
        subject: 'Math',
        due_date: '2020-01-01',
        links: [],
      },
    ])

    const all = await api.listAssignments()
    expect(all[0].title).toBe('Earliest task')
    expect(all.at(-1)?.title).toBe('Undated reading log')

    const undated = all.at(-1)!
    expect(undated.status).toBe('todo')
    expect(undated.links).toMatchObject([
      { label: null, url: 'https://example.com/first', position: 0 },
      { label: 'Second', url: 'https://example.com/second', position: 1 },
    ])
  })

  it('stamps submitted_at and reviewed_at on lifecycle transitions', async () => {
    const api = createDemoApi()
    const [student] = await api.listStudents()

    await api.createAssignments([
      {
        student_id: student.id,
        title: 'Fractions practice',
        subject: 'Math',
        due_date: '2026-12-20',
        links: [],
      },
    ])

    const created = (await api.listAssignments()).find((a) => a.title === 'Fractions practice')!
    expect(created.submitted_at).toBeNull()
    expect(created.reviewed_at).toBeNull()

    await api.updateAssignment(created.id, { status: 'submitted', student_note: 'Finished all 10 problems' })
    const submitted = (await api.listAssignments()).find((a) => a.id === created.id)!
    expect(submitted.status).toBe('submitted')
    expect(submitted.student_note).toBe('Finished all 10 problems')
    expect(submitted.submitted_at).not.toBeNull()
    expect(submitted.reviewed_at).toBeNull()

    await api.updateAssignment(created.id, { status: 'needs_changes', parent_feedback: 'Check #7 again' })
    const sentBack = (await api.listAssignments()).find((a) => a.id === created.id)!
    expect(sentBack.status).toBe('needs_changes')
    expect(sentBack.parent_feedback).toBe('Check #7 again')
    expect(sentBack.reviewed_at).not.toBeNull()

    await api.updateAssignment(created.id, { status: 'verified' })
    const verified = (await api.listAssignments()).find((a) => a.id === created.id)!
    expect(verified.status).toBe('verified')
    expect(verified.reviewed_at).not.toBeNull()
  })

  it('deletes only the targeted assignment', async () => {
    const api = createDemoApi()
    const before = await api.listAssignments()
    const target = before[0]

    await api.deleteAssignment(target.id)

    const after = await api.listAssignments()
    expect(after).toHaveLength(before.length - 1)
    expect(after.some((a) => a.id === target.id)).toBe(false)
  })

  describe('editing', () => {
    const details = (student_id: string): AssignmentDetails => ({
      student_id,
      title: 'Edited title',
      subject: 'Science',
      instructions: null,
      due_date: null,
      links: [{ label: '', url: 'https://example.com/a' }, { label: 'B', url: 'https://example.com/b' }],
    })

    it.each<AssignmentStatus>(['todo', 'in_progress', 'submitted', 'needs_changes', 'verified'])(
      'replaces the details and links of a %s assignment and keeps everything else',
      async (status) => {
        const api = createDemoApi()
        const before = (await api.listAssignments()).find((a) => a.status === status)!

        await api.updateAssignmentDetails(before.id, details(before.student_id))

        const after = (await createDemoApi().listAssignments()).find((a) => a.id === before.id)!
        expect(after).toEqual({
          ...before,
          ...details(before.student_id),
          links: [
            { id: expect.any(String), label: null, url: 'https://example.com/a', position: 0 },
            { id: expect.any(String), label: 'B', url: 'https://example.com/b', position: 1 },
          ],
        })
      },
    )

    it('moves an assignment to another student only while it is to do', async () => {
      const api = createDemoApi()
      const [maya, theo] = await api.listStudents()
      const mayas = (await api.listAssignments()).filter((a) => a.student_id === maya.id)
      const todo = mayas.find((a) => a.status === 'todo')!

      await api.updateAssignmentDetails(todo.id, details(theo.id))
      const all = await api.listAssignments()
      expect(all.find((a) => a.id === todo.id)?.student_id).toBe(theo.id)

      for (const started of mayas.filter((a) => a.status !== 'todo')) {
        await expect(api.updateAssignmentDetails(started.id, details(theo.id))).rejects.toThrow('another student')
      }
      expect(await api.listAssignments()).toEqual(all)
    })

    it("refuses a submission from a student's page that was open before the assignment moved", async () => {
      const api = createDemoApi()
      const [maya, theo] = await api.listStudents()
      const todo = (await api.listAssignments()).find((a) => a.student_id === maya.id && a.status === 'todo')!
      await api.updateAssignmentDetails(todo.id, details(theo.id))
      const moved = await api.listAssignments()

      const submission = { status: 'submitted', student_note: "Maya's note" } as const
      await expect(api.updateAssignment(todo.id, submission, maya.id)).rejects.toThrow('not found')
      expect(await api.listAssignments()).toEqual(moved)

      await api.updateAssignment(todo.id, { ...submission, student_note: "Theo's note" }, theo.id)
      const now = (await api.listAssignments()).find((a) => a.id === todo.id)
      expect(now).toMatchObject({ student_id: theo.id, status: 'submitted', student_note: "Theo's note" })
    })

    it('changes a student without touching the others or any assignment', async () => {
      const api = createDemoApi()
      const [maya, theo] = await api.listStudents()
      const assignments = await api.listAssignments()

      await api.updateStudent(maya.id, { name: 'Maia', grade_level: null, color: 'plum' })

      const reloaded = createDemoApi()
      expect(await reloaded.listStudents()).toEqual([{ ...maya, name: 'Maia', grade_level: null, color: 'plum' }, theo])
      expect(await reloaded.listAssignments()).toEqual(assignments)
    })

    it('rejects a missing assignment or student', async () => {
      const api = createDemoApi()
      const [maya] = await api.listStudents()
      await expect(api.updateAssignmentDetails('gone', details(maya.id))).rejects.toThrow('not found')
      await expect(api.updateStudent('gone', { name: 'X', grade_level: null, color: 'iris' })).rejects.toThrow('not found')
    })
  })
})
