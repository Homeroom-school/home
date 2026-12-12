import { createContext, useContext } from 'react'
import type { PinResult } from '../lib/pin'

interface LockState {
  /** null while we're still asking whether a PIN exists. */
  hasPin: boolean | null
  unlocked: boolean
  unlock(pin: string): Promise<PinResult>
  setPin(newPin: string, currentPin?: string): Promise<PinResult>
  lock(): void
}

export const LockContext = createContext<LockState | null>(null)

export function useLock(): LockState {
  const value = useContext(LockContext)
  if (!value) throw new Error('useLock must be used inside LockProvider')
  return value
}
