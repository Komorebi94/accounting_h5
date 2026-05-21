import type { PlayModePlugin } from '@/play-modes/types'
import type { BankerZeroSumSettings } from './settings'
import { DEFAULT_BANKER_ZERO_SUM_SETTINGS } from './settings'
import { validateBankerZeroSum, buildBankerZeroSumRound } from './engine'
import { BankerZeroSumSettingsPanel } from './SettingsPanel'

export const bankerZeroSumPlugin: PlayModePlugin<BankerZeroSumSettings> = {
    meta: {
        id: 'banker_zero_sum',
        label: '庄家零和',
        description: '指定庄家，闲家赢/赢双倍/输，庄家点数自动平衡',
        theme: { accent: '#07c160' },
    },
    defaultSettings: DEFAULT_BANKER_ZERO_SUM_SETTINGS,
    recordsUi: {
        needBanker: true,
        results: ['win', 'win_double', 'lose'],
        showPicker: true,
    },
    validate: (people, ctx) => validateBankerZeroSum(people, ctx.settings),
    buildRound: (people, ctx) => buildBankerZeroSumRound(people, ctx.modeId),
    SettingsPanel: BankerZeroSumSettingsPanel,
}
