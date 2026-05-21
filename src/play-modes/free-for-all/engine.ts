import type { Person, Round, RoundPerson, SettleError } from '@/types/game'
import type { ModeId } from '@/play-modes/types'
import type { FreeForAllSettings } from './settings'

export function validateFreeForAll(
    people: Person[],
    _settings: FreeForAllSettings,
): SettleError | null {
    if (!people.length) return 'NO_PEOPLE'
    if (people.some((p) => !p.result)) return 'UNMARKED_RESULT'
    return null
}

function calcDelta(result: Person['result'], number: number): number {
    if (result === 'win') return number
    if (result === 'lose') return -number
    return 0
}

export function buildFreeForAllRound(people: Person[], modeId: ModeId): Round {
    const roundPeople: RoundPerson[] = people.map((p) => ({
        id: p.id,
        name: p.name,
        isBanker: false,
        number: p.number,
        result: p.result,
        delta: calcDelta(p.result, p.number),
    }))

    const total = roundPeople.reduce((sum, p) => sum + p.delta, 0)
    if (Math.abs(total) > 0.001) {
        throw new Error('NOT_ZERO_SUM')
    }

    return {
        id: Date.now(),
        createdAt: Date.now(),
        modeId,
        people: roundPeople,
    }
}
