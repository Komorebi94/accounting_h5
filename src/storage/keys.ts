import type { ModeId } from '@/play-modes/types'

const PREFIX = 'accounting_h5'

export const storageKeys = {
    appMeta: `${PREFIX}:app_meta`,
    disclaimer: `${PREFIX}:disclaimer_accepted`,
    modeRecords: (modeId: ModeId) => `${PREFIX}:mode:${modeId}:records`,
    modeSettings: (modeId: ModeId) => `${PREFIX}:mode:${modeId}:settings`,
} as const
