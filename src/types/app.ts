import type { ModeId } from '@/play-modes/types'

export interface AppMeta {
    version: 1
    lastModeId?: ModeId
}

export const DEFAULT_APP_META: AppMeta = {
    version: 1,
}
