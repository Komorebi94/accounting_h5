import type { ModeId, ModeSettings, PlayModePlugin } from '@/play-modes/types'
import { bankerZeroSumPlugin } from '@/play-modes/banker-zero-sum'
import { freeForAllPlugin } from '@/play-modes/free-for-all'

const plugins = [bankerZeroSumPlugin, freeForAllPlugin] as PlayModePlugin<ModeSettings>[]

const byId = new Map<ModeId, PlayModePlugin<ModeSettings>>(plugins.map((p) => [p.meta.id, p]))

export const playModeRegistry = {
    list(): PlayModePlugin<ModeSettings>[] {
        return plugins
    },

    get(modeId: string): PlayModePlugin<ModeSettings> | undefined {
        return byId.get(modeId as ModeId)
    },

    isValid(modeId: string): modeId is ModeId {
        return byId.has(modeId as ModeId)
    },
}
