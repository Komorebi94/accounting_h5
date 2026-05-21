import { getJson, setJson } from '@/storage/adapter'
import { storageKeys } from '@/storage/keys'
import type { ModeId, ModeSettings } from '@/play-modes/types'
import type { Round } from '@/types/game'

export const playDataService = {
    getRecords(modeId: ModeId): Round[] {
        return getJson(storageKeys.modeRecords(modeId), [])
    },

    appendRound(modeId: ModeId, round: Round): void {
        const list = this.getRecords(modeId)
        setJson(storageKeys.modeRecords(modeId), [...list, round])
    },

    clearRecords(modeId: ModeId): void {
        localStorage.removeItem(storageKeys.modeRecords(modeId))
    },

    getSettings<T extends ModeSettings>(modeId: ModeId, defaults: T): T {
        return getJson(storageKeys.modeSettings(modeId), defaults)
    },

    saveSettings(modeId: ModeId, settings: ModeSettings): void {
        setJson(storageKeys.modeSettings(modeId), settings)
    },

    clearSettings(modeId: ModeId, defaults: ModeSettings): void {
        setJson(storageKeys.modeSettings(modeId), defaults)
    },
}
