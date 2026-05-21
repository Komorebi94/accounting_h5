import { getJson, setJson } from '@/storage/adapter'
import { storageKeys } from '@/storage/keys'
import type { AppMeta } from '@/types/app'
import { DEFAULT_APP_META } from '@/types/app'
import type { ModeId } from '@/play-modes/types'

export const appMetaService = {
    get(): AppMeta {
        return getJson(storageKeys.appMeta, DEFAULT_APP_META)
    },

    save(meta: AppMeta): void {
        setJson(storageKeys.appMeta, meta)
    },

    setLastModeId(modeId: ModeId): void {
        const meta = this.get()
        this.save({ ...meta, lastModeId: modeId })
    },
}
