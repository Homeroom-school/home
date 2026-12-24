import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createDemoApi } from '../lib/api.demo'
import { createSupabaseApi } from '../lib/api.supabase'
import { supabase } from '../lib/supabase'
import type { Api, Assignment, Student } from '../lib/types'
import { DataContext, type DataState } from './useData'

/** Loads the family's students and assignments once and reloads after every change. */
export function DataProvider({ children }: { children: ReactNode }) {
  const api: Api = useMemo(() => (supabase ? createSupabaseApi(supabase) : createDemoApi()), [])
  const [students, setStudents] = useState<Student[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(() => {
    return Promise.all([api.listStudents(), api.listAssignments()])
      .then(([nextStudents, nextAssignments]) => {
        setStudents(nextStudents)
        setAssignments(nextAssignments)
        setError(null)
      })
      .catch((cause) => {
        console.error(cause)
        setError("We couldn't load your data. Check your connection and refresh.")
      })
      .finally(() => setLoading(false))
  }, [api])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const value = useMemo<DataState>(() => {
    const change = async (work: Promise<void>) => {
      await work
      await refresh()
    }
    return {
      students,
      assignments,
      loading,
      error,
      createStudent: (input) => change(api.createStudent(input)),
      updateStudent: (id, details) => change(api.updateStudent(id, details)),
      createAssignments: (inputs) => change(api.createAssignments(inputs)),
      updateAssignment: (id, patch, studentId) => change(api.updateAssignment(id, patch, studentId)),
      updateAssignmentDetails: (id, details) => change(api.updateAssignmentDetails(id, details)),
      deleteAssignment: (id) => change(api.deleteAssignment(id)),
    }
  }, [api, students, assignments, loading, error, refresh])

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
