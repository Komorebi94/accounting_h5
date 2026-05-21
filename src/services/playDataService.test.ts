import { describe, it, expect, beforeEach } from 'vitest'
import { playDataService } from './playDataService'
import type { Round } from '@/types/game'

const roundA: Round = {
    id: 1,
    createdAt: 1,
    modeId: 'banker_zero_sum',
    people: [],
}

describe('playDataService storage isolation', () => {
    beforeEach(() => {
        localStorage.clear()
    })

    it('mode A write does not affect mode B', () => {
        playDataService.appendRound('banker_zero_sum', roundA)
        expect(playDataService.getRecords('banker_zero_sum')).toHaveLength(1)
        expect(playDataService.getRecords('free_for_all')).toHaveLength(0)
    })
})
