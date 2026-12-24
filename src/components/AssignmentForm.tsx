import { Link2, Plus, Trash2 } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { safeUrl } from '../lib/format'
import { SUBJECTS, withSaved } from '../lib/subjects'
import type { Assignment, AssignmentDetails, NewLink, Student } from '../lib/types'
import { Button, Field, Input, Select, Textarea } from './ui'

interface Props {
  students: Student[]
  defaultStudentId?: string
  /** Pass an existing assignment to edit it instead of creating one. */
  assignment?: Assignment
  onSubmit(details: AssignmentDetails): Promise<void>
  onCancel(): void
}

const EMPTY_LINK: NewLink = { label: '', url: '' }

export function AssignmentForm({ students, defaultStudentId, assignment, onSubmit, onCancel }: Props) {
  const started = assignment !== undefined && assignment.status !== 'todo'
  const reasonId = useId()
  const [studentId, setStudentId] = useState(assignment?.student_id ?? defaultStudentId ?? students[0]?.id ?? '')
  const [title, setTitle] = useState(assignment?.title ?? '')
  const [subject, setSubject] = useState(assignment?.subject ?? SUBJECTS[0])
  const [dueDate, setDueDate] = useState(assignment?.due_date ?? '')
  const [instructions, setInstructions] = useState(assignment?.instructions ?? '')
  const [links, setLinks] = useState<NewLink[]>(
    assignment?.links.length ? assignment.links.map(({ label, url }) => ({ label: label ?? '', url })) : [EMPTY_LINK],
  )
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const setLink = (index: number, patch: Partial<NewLink>) =>
    setLinks((current) => current.map((link, i) => (i === index ? { ...link, ...patch } : link)))

  const removeLink = (button: HTMLButtonElement, index: number) => {
    // The button is about to disappear, so give keyboard focus somewhere to go.
    button.form?.querySelector<HTMLElement>('[data-add-link]')?.focus()
    setLinks((current) => (current.length > 1 ? current.filter((_, i) => i !== index) : [EMPTY_LINK]))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim()) {
      setError('Give the assignment a title.')
      event.currentTarget.querySelector('input')?.focus()
      return
    }
    const filled = links.filter((link) => link.url.trim())
    const cleaned: NewLink[] = []
    for (const link of filled) {
      // Be forgiving: "khanacademy.org/..." is fine, we add the https://.
      const url = safeUrl(/^https?:\/\//i.test(link.url.trim()) ? link.url : `https://${link.url.trim()}`)
      if (!url) {
        setError(`"${link.url}" doesn't look like a web link.`)
        return
      }
      cleaned.push({ label: link.label.trim(), url })
    }
    setError(null)
    setSaving(true)
    try {
      await onSubmit({
        student_id: studentId,
        title: title.trim(),
        subject,
        instructions: instructions.trim() || null,
        due_date: dueDate || null,
        links: cleaned,
      })
    } catch (cause) {
      console.error(cause)
      const moving = assignment !== undefined && studentId !== assignment.student_id
      setError(
        moving
          ? "That didn't save. Work that has been started can't move to another student. Reload the page to check, then try again."
          : "That didn't save. Please try again.",
      )
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Title">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Fractions practice set 3"
          maxLength={200}
          required
          autoFocus
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Student">
          <Select
            className="disabled:opacity-60"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            disabled={started}
            aria-describedby={started ? reasonId : undefined}
            required
          >
            {students.map((student) => (
              <option key={student.id} value={student.id}>{student.name}</option>
            ))}
          </Select>
        </Field>
        {started && (
          <p id={reasonId} className="-mt-2 text-xs text-muted sm:order-last sm:col-span-3">Work has started, so this assignment stays with the same student.</p>
        )}
        <Field label="Subject">
          <Select value={subject} onChange={(e) => setSubject(e.target.value)}>
            {withSaved(SUBJECTS, assignment?.subject).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Due">
          <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </Field>
      </div>

      <Field label="Instructions" hint="Optional">
        <Textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="What should your student do, and what does done look like?" />
      </Field>

      <div>
        <p className="mb-1.5 flex items-center gap-1.5 text-[13px] font-medium">
          <Link2 className="size-3.5 text-faint" /> Where the work happens
        </p>
        <div className="space-y-2">
          {links.map((link, index) => (
            <div key={index} className="flex gap-2">
              <Input className="w-2/5" value={link.label} onChange={(e) => setLink(index, { label: e.target.value })} placeholder="Name" aria-label={`Link ${index + 1} name`} />
              <Input value={link.url} onChange={(e) => setLink(index, { url: e.target.value })} placeholder="https://..." inputMode="url" aria-label={`Link ${index + 1} address`} />
              {(links.length > 1 || assignment) && (
                <button type="button" aria-label={`Remove link ${index + 1}`} onClick={(e) => removeLink(e.currentTarget, index)} className="rounded-lg px-2 text-faint hover:bg-sunken hover:text-danger">
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
          ))}
        </div>
        <Button data-add-link variant="ghost" size="sm" className="mt-2 -ml-2" onClick={() => setLinks((current) => [...current, EMPTY_LINK])}>
          <Plus className="size-3.5" /> Add another link
        </Button>
      </div>

      {error && <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>}

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" type="submit" disabled={saving || !studentId}>
          {saving ? 'Saving…' : assignment ? 'Save changes' : 'Add assignment'}
        </Button>
      </div>
    </form>
  )
}
