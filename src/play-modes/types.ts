import type { Person, Round, SettleError } from '@/types/game'
import type { BankerZeroSumSettings } from './banker-zero-sum/settings'
import type { FreeForAllSettings } from './free-for-all/settings'

export type ModeId = 'banker_zero_sum' | 'free_for_all'

export type ModeSettings = BankerZeroSumSettings | FreeForAllSettings

export interface PlayModeMeta {
    id: ModeId
    label: string
    description: string
    theme?: { accent: string }
}

export interface PlayModeContext<TSettings extends ModeSettings> {
    modeId: ModeId
    settings: TSettings
}

export interface PlayModePlugin<TSettings extends ModeSettings> {
    meta: PlayModeMeta
    defaultSettings: TSettings
    recordsUi: {
        needBanker: boolean
        results: Array<'win' | 'win_double' | 'lose'>
        showPicker: boolean
    }
    validate(people: Person[], ctx: PlayModeContext<TSettings>): SettleError | null
    buildRound(people: Person[], ctx: PlayModeContext<TSettings>): Round
    extraStats?(records: Round[]): unknown
    SettingsPanel: React.ComponentType<{
        settings: TSettings
        onChange: (next: TSettings) => void
    }>
}
