import { createContext, useContext } from 'react'

export interface AuthState {
  /** True when there is no Supabase project yet and the app runs on sample data. */
  demo: boolean
  loading: boolean
  signedIn: boolean
  email: string | null
  signOut(): Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
