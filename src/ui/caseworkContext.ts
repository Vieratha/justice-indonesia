import { createContext, useContext } from 'react'
import { CASE_INDEX, type CaseIndexEntry } from '../data/mock/cases'
import { progressOf, type Casework, type Outcome } from '../state/casework'

// The loaded game's case engine state (Tahap 4). `act` applies one engine action and reports errors as toasts.
export type CaseworkApi = { work: Casework; act: (fn: (s: Casework) => Outcome) => boolean }

export const CaseworkContext = createContext<CaseworkApi | null>(null)

export function useCasework(): CaseworkApi {
  const v = useContext(CaseworkContext)
  if (!v) throw new Error('useCasework dipakai di luar permainan yang dimuat.')
  return v
}

/** The case index with each case's live status from the engine. */
export function useLiveCases(): CaseIndexEntry[] {
  const { work } = useCasework()
  return CASE_INDEX.map((c) => ({ ...c, status: progressOf(work, c.id).status }))
}
