import type { PlayModePlugin } from '@/play-modes/types'
import type { FreeForAllSettings } from './settings'
import { DEFAULT_FREE_FOR_ALL_SETTINGS } from './settings'
import { validateFreeForAll, buildFreeForAllRound } from './engine'
import { FreeForAllSettingsPanel } from './SettingsPanel'

export const freeForAllPlugin: PlayModePlugin<FreeForAllSettings> = {
    meta: {
        id: 'free_for_all',
        label: '自由对战',
        description: '无庄家，每人标记赢/输，点数零和结算',
        theme: { accent: '#1989fa' },
    },
    defaultSettings: DEFAULT_FREE_FOR_ALL_SETTINGS,
    recordsUi: {
        needBanker: false,
        results: ['win', 'lose'],
        showPicker: false,
    },
    validate: (people, ctx) => validateFreeForAll(people, ctx.settings),
    buildRound: (people, ctx) => buildFreeForAllRound(people, ctx.modeId),
    SettingsPanel: FreeForAllSettingsPanel,
}
