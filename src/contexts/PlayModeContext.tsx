import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { ModeId, ModeSettings, PlayModePlugin } from '@/play-modes/types'
import type { Round } from '@/types/game'
import { playDataService } from '@/services/playDataService'

interface PlayModeContextValue {
    modeId: ModeId
    plugin: PlayModePlugin<ModeSettings>
    settings: ModeSettings
    updateSettings: (next: ModeSettings) => void
    records: Round[]
    appendRound: (round: Round) => void
    clearRecords: () => void
    refreshRecords: () => void
}

const PlayModeCtx = createContext<PlayModeContextValue | null>(null)

interface ProviderProps {
    modeId: ModeId
    plugin: PlayModePlugin<ModeSettings>
    children: ReactNode
}

export function PlayModeProvider({ modeId, plugin, children }: ProviderProps) {
    const [settings, setSettings] = useState<ModeSettings>(() =>
        playDataService.getSettings(modeId, plugin.defaultSettings),
    )
    const [records, setRecords] = useState<Round[]>(() => playDataService.getRecords(modeId))

    const updateSettings = useCallback(
        (next: ModeSettings) => {
            setSettings(next)
            playDataService.saveSettings(modeId, next)
        },
        [modeId],
    )

    const appendRound = useCallback(
        (round: Round) => {
            playDataService.appendRound(modeId, round)
            setRecords(playDataService.getRecords(modeId))
        },
        [modeId],
    )

    const clearRecords = useCallback(() => {
        playDataService.clearRecords(modeId)
        setRecords([])
    }, [modeId])

    const refreshRecords = useCallback(() => {
        setRecords(playDataService.getRecords(modeId))
    }, [modeId])

    const value = useMemo(
        () => ({
            modeId,
            plugin,
            settings,
            updateSettings,
            records,
            appendRound,
            clearRecords,
            refreshRecords,
        }),
        [
            modeId,
            plugin,
            settings,
            updateSettings,
            records,
            appendRound,
            clearRecords,
            refreshRecords,
        ],
    )

    return <PlayModeCtx.Provider value={value}>{children}</PlayModeCtx.Provider>
}

export function usePlayMode(): PlayModeContextValue {
    const ctx = useContext(PlayModeCtx)
    if (!ctx) throw new Error('usePlayMode must be used within PlayModeProvider')
    return ctx
}
