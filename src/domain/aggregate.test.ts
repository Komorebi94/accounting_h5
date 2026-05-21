import { describe, it, expect } from 'vitest'
import { aggregateByPerson } from './aggregate'
import type { Round } from '@/types/game'

describe('aggregateByPerson', () => {
    it('aggregates totals and sorts descending', () => {
        const records: Round[] = [
            {
                id: 1,
                createdAt: 1,
                modeId: 'free_for_all',
                people: [
                    { id: '1', name: 'Bob', isBanker: false, number: 5, result: 'win', delta: 5 },
                    { id: '2', name: 'Amy', isBanker: false, number: 5, result: 'lose', delta: -5 },
                ],
            },
            {
                id: 2,
                createdAt: 2,
                modeId: 'free_for_all',
                people: [
                    { id: '1', name: 'Amy', isBanker: false, number: 3, result: 'win', delta: 3 },
                    { id: '2', name: 'Bob', isBanker: false, number: 3, result: 'lose', delta: -3 },
                ],
            },
        ]
        const stats = aggregateByPerson(records)
        expect(stats[0].name).toBe('Bob')
        expect(stats[0].total).toBe(2)
        expect(stats[1].name).toBe('Amy')
        expect(stats[1].total).toBe(-2)
        expect(stats[1].winCount).toBe(1)
        expect(stats[1].loseCount).toBe(1)
    })
})
