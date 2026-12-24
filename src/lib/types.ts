export type AssignmentStatus = 'todo' | 'in_progress' | 'submitted' | 'needs_changes' | 'verified'

export interface Student {
  id: string
  name: string
  grade_level: string | null
  color: string
  created_at: string
}

export interface AssignmentLink {
  id: string
  label: string | null
  url: string
  position: number
}

export interface Assignment {
  id: string
  student_id: string
  title: string
  subject: string
  instructions: string | null
  /** Calendar date, YYYY-MM-DD */
  due_date: string | null
  status: AssignmentStatus
  student_note: string | null
  submitted_at: string | null
  parent_feedback: string | null
  reviewed_at: string | null
  created_at: string
  links: AssignmentLink[]
}

export interface NewLink {
  label: string
  url: string
}

export interface NewAssignment {
  student_id: string
  title: string
  subject: string
  instructions?: string | null
  due_date?: string | null
  links: NewLink[]
}

/** The fields a parent fills in. Every one is sent, so a cleared field is saved as empty. */
export type AssignmentDetails = Required<NewAssignment>

export interface NewStudent {
  name: string
  grade_level: string | null
  color: string
}

export type AssignmentPatch = Partial<Pick<Assignment, 'status' | 'student_note' | 'parent_feedback'>>

/** Everything the UI needs from a backend. Implemented by Supabase and by the in-browser demo store. */
export interface Api {
  listStudents(): Promise<Student[]>
  createStudent(input: NewStudent): Promise<void>
  updateStudent(id: string, details: NewStudent): Promise<void>
  listAssignments(): Promise<Assignment[]>
  createAssignments(inputs: NewAssignment[]): Promise<void>
  /**
   * Student screens pass `studentId`, the student whose work this is. The save
   * fails if the assignment has since moved to someone else, so a page left
   * open can't put one child's note on another child's record.
   */
  updateAssignment(id: string, patch: AssignmentPatch, studentId?: string): Promise<void>
  /** Saves completely or not at all, and never touches the status, note, feedback or review dates. */
  updateAssignmentDetails(id: string, details: AssignmentDetails): Promise<void>
  deleteAssignment(id: string): Promise<void>
}
