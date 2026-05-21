import { storageKeys } from '@/storage/keys'
import { getJson, setJson } from '@/storage/adapter'
import type { AppMeta } from '@/types/app'
import { DEFAULT_APP_META } from '@/types/app'
import type { ModeId, ModeSettings } from '@/play-modes/types'
import type { Round } from '@/types/game'
import { playModeRegistry } from './playModeRegistry'
import { playDataService } from './playDataService'

export interface AppExportBundle {
    meta: AppMeta
    modes: Record<ModeId, { records: Round[]; settings: ModeSettings }>
}

export function exportAll(): AppExportBundle {
    const meta = getJson(storageKeys.appMeta, DEFAULT_APP_META)
    const modes = {} as AppExportBundle['modes']
    for (const plugin of playModeRegistry.list()) {
        const id = plugin.meta.id
        modes[id] = {
            records: playDataService.getRecords(id),
            settings: playDataService.getSettings(id, plugin.defaultSettings),
        }
    }
    return { meta, modes }
}

export function importAll(bundle: AppExportBundle): void {
    setJson(storageKeys.appMeta, bundle.meta)
    for (const plugin of playModeRegistry.list()) {
        const id = plugin.meta.id
        const data = bundle.modes[id]
        if (!data) continue
        setJson(storageKeys.modeRecords(id), data.records)
        setJson(storageKeys.modeSettings(id), data.settings)
    }
}

export function clearAllModes(): void {
    for (const plugin of playModeRegistry.list()) {
        const id = plugin.meta.id
        localStorage.removeItem(storageKeys.modeRecords(id))
        playDataService.clearSettings(id, plugin.defaultSettings)
    }
    setJson(storageKeys.appMeta, DEFAULT_APP_META)
}
