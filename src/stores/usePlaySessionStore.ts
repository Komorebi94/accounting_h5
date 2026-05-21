import { create } from 'zustand'
import type { Person } from '@/types/game'

interface PlaySessionState {
    people: Person[]
    locked: boolean
    pickedName: string
    setPeople: (people: Person[]) => void
    addPerson: (person: Person) => void
    updatePerson: (id: string, patch: Partial<Person>) => void
    removePerson: (id: string) => void
    setLocked: (locked: boolean) => void
    setPickedName: (name: string) => void
    resetRoundMarks: () => void
    reset: () => void
}

const initialState = {
    people: [] as Person[],
    locked: false,
    pickedName: '',
}

export const usePlaySessionStore = create<PlaySessionState>((set) => ({
    ...initialState,
    setPeople: (people) => set({ people }),
    addPerson: (person) => set((s) => ({ people: [...s.people, person] })),
    updatePerson: (id, patch) =>
        set((s) => ({
            people: s.people.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),
    removePerson: (id) => set((s) => ({ people: s.people.filter((p) => p.id !== id) })),
    setLocked: (locked) => set({ locked }),
    setPickedName: (pickedName) => set({ pickedName }),
    resetRoundMarks: () =>
        set((s) => ({
            locked: false,
            pickedName: '',
            people: s.people.map((p) => ({ ...p, result: '' as const })),
        })),
    reset: () => set(initialState),
}))
