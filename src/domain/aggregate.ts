import type { PersonStat } from '@/types/game'
import type { Round } from '@/types/game'

export function aggregateByPerson(records: Round[]): PersonStat[] {
    const map = new Map<string, PersonStat>()
    for (const round of records) {
        for (const p of round.people) {
            if (!p.name) continue
            const stat = map.get(p.name) ?? {
                name: p.name,
                total: 0,
                winCount: 0,
                loseCount: 0,
                rounds: 0,
            }
            const delta = Number(p.delta) || 0
            stat.total += delta
            stat.rounds += 1
            if (delta > 0) stat.winCount++
            else if (delta < 0) stat.loseCount++
            map.set(p.name, stat)
        }
    }
    return [...map.values()].sort((a, b) => b.total - a.total)
}
