import { usePlayMode } from '@/contexts/PlayModeContext'
import { useFeedback } from '@/contexts/FeedbackContext'
import { playDataService } from '@/services/playDataService'

export function SettingsPage() {
    const { modeId, plugin, settings, updateSettings } = usePlayMode()
    const { SettingsPanel } = plugin
    const { confirm, toast } = useFeedback()

    const handleReset = async () => {
        const ok = await confirm({
            title: '恢复默认设置',
            message: '将恢复本玩法的全部设置为默认值。',
            confirmText: '恢复',
        })
        if (!ok) return
        playDataService.clearSettings(modeId, plugin.defaultSettings)
        updateSettings(plugin.defaultSettings)
        toast('已恢复默认设置', 'success')
    }

    return (
        <div className="page">
            <h2 className="page-title">{plugin.meta.label}</h2>
            <p className="page-desc">本玩法专属配置，不影响其他玩法</p>
            <div className="card">
                <SettingsPanel settings={settings} onChange={updateSettings} />
            </div>
            <button
                type="button"
                className="btn btn-ghost btn-block"
                style={{ marginTop: 16 }}
                onClick={handleReset}
            >
                恢复默认设置
            </button>
        </div>
    )
}
