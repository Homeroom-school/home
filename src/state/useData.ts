import { createContext, useContext } from 'react'
import type { Assignment, AssignmentDetails, AssignmentPatch, NewAssignment, NewStudent, Student } from '../lib/types'

export interface DataState {
  students: Student[]
  assignments: Assignment[]
  loading: boolean
  error: string | null
  createStudent(input: NewStudent): Promise<void>
  updateStudent(id: string, details: NewStudent): Promise<void>
  createAssignments(inputs: NewAssignment[]): Promise<void>
  updateAssignment(id: string, patch: AssignmentPatch, studentId?: string): Promise<void>
  updateAssignmentDetails(id: string, details: AssignmentDetails): Promise<void>
  deleteAssignment(id: string): Promise<void>
}

export const DataContext = createContext<DataState | null>(null)

export function useData(): DataState {
  const value = useContext(DataContext)
  if (!value) throw new Error('useData must be used inside DataProvider')
  return value
}
