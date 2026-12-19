import { beforeEach, describe, expect, it } from 'vitest'
import { createDemoApi } from './api.demo'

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
})
