import { describe, it, expect } from 'vitest'
import { validateBankerZeroSum, buildBankerZeroSumRound } from './engine'
import { DEFAULT_BANKER_ZERO_SUM_SETTINGS } from './settings'
import type { Person } from '@/types/game'

function person(overrides: Partial<Person> = {}): Person {
    return {
        id: '1',
        name: 'A',
        number: 10,
        isBanker: false,
        result: 'win',
        ...overrides,
    }
}

describe('banker-zero-sum engine', () => {
    it('validate returns NO_PEOPLE when empty', () => {
        expect(validateBankerZeroSum([], DEFAULT_BANKER_ZERO_SUM_SETTINGS)).toBe('NO_PEOPLE')
    })

    it('validate returns NO_BANKER when no banker', () => {
        const people = [person({ isBanker: false })]
        expect(validateBankerZeroSum(people, DEFAULT_BANKER_ZERO_SUM_SETTINGS)).toBe('NO_BANKER')
    })

    it('buildRound satisfies zero sum', () => {
        const people: Person[] = [
            person({ id: 'b', name: '庄', isBanker: true, result: '' }),
            person({ id: '1', name: 'A', result: 'win', number: 10 }),
            person({ id: '2', name: 'B', result: 'lose', number: 10 }),
        ]
        const round = buildBankerZeroSumRound(people, 'banker_zero_sum')
        const total = round.people.reduce((s, p) => s + p.delta, 0)
        expect(Math.abs(total)).toBeLessThan(0.001)
        expect(round.people.find((p) => p.isBanker)?.delta).toBeCloseTo(0)
    })

    it('win_double doubles delta', () => {
        const people: Person[] = [
            person({ id: 'b', name: '庄', isBanker: true }),
            person({ id: '1', name: 'A', result: 'win_double', number: 5 }),
            person({ id: '2', name: 'B', result: 'lose', number: 5 }),
        ]
        const round = buildBankerZeroSumRound(people, 'banker_zero_sum')
        const winner = round.people.find((p) => p.name === 'A')
        expect(winner?.delta).toBe(10)
    })
})
