import type { ModeId } from '@/play-modes/types'

export interface Person {
    id: string
    name: string
    number: number
    isBanker: boolean
    result: '' | 'win' | 'win_double' | 'lose'
}

export interface RoundPerson {
    id: string
    name: string
    isBanker: boolean
    number: number
    result: 'win' | 'lose' | 'win_double' | ''
    delta: number
}

export interface Round {
    id: number
    createdAt: number
    modeId: ModeId
    people: RoundPerson[]
}

export interface PersonStat {
    name: string
    total: number
    rounds: number
    winCount: number
    loseCount: number
}

export type SettleError =
    | 'NO_PEOPLE'
    | 'NO_BANKER'
    | 'NO_NON_BANKER'
    | 'UNMARKED_RESULT'
    | 'NOT_ZERO_SUM'

export const SETTLE_ERROR_MESSAGES: Record<SettleError, string> = {
    NO_PEOPLE: '请先添加人员',
    NO_BANKER: '请指定庄家',
    NO_NON_BANKER: '至少需要一名非庄家',
    UNMARKED_RESULT: '请为所有人标记输赢',
    NOT_ZERO_SUM: '结算结果不满足零和',
}
