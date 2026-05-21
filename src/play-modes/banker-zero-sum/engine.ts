import type { Person, Round, RoundPerson, SettleError } from '@/types/game'
import type { ModeId } from '@/play-modes/types'
import type { BankerZeroSumSettings } from './settings'

export function validateBankerZeroSum(
    people: Person[],
    _settings: BankerZeroSumSettings,
): SettleError | null {
    if (!people.length) return 'NO_PEOPLE'
    const banker = people.find((p) => p.isBanker)
    if (!banker) return 'NO_BANKER'
    const others = people.filter((p) => !p.isBanker)
    if (!others.length) return 'NO_NON_BANKER'
    if (others.some((p) => !p.result)) return 'UNMARKED_RESULT'
    return null
}

function calcDelta(result: Person['result'], number: number): number {
    if (result === 'win') return number
    if (result === 'win_double') return number * 2
    if (result === 'lose') return -number
    return 0
}

export function buildBankerZeroSumRound(people: Person[], modeId: ModeId): Round {
    const banker = people.find((p) => p.isBanker)!
    const others = people.filter((p) => !p.isBanker)

    const roundPeople: RoundPerson[] = others.map((p) => ({
        id: p.id,
        name: p.name,
        isBanker: false,
        number: p.number,
        result: p.result,
        delta: calcDelta(p.result, p.number),
    }))

    const bankerDelta = -roundPeople.reduce((sum, p) => sum + p.delta, 0)
    roundPeople.unshift({
        id: banker.id,
        name: banker.name,
        isBanker: true,
        number: banker.number,
        result: '',
        delta: bankerDelta,
    })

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
