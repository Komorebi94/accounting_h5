import type { FreeForAllSettings } from './settings'

interface Props {
    settings: FreeForAllSettings
    onChange: (next: FreeForAllSettings) => void
}

export function FreeForAllSettingsPanel({ settings, onChange }: Props) {
    const patch = (partial: Partial<FreeForAllSettings>) => onChange({ ...settings, ...partial })

    return (
        <div className="settings-form">
            <label className="settings-row">
                <span>结算震动</span>
                <span className="switch">
                    <input
                        type="checkbox"
                        checked={settings.vibrateOnSettle}
                        onChange={(e) => patch({ vibrateOnSettle: e.target.checked })}
                    />
                    <span className="switch-slider" />
                </span>
            </label>
            <label className="settings-row">
                <span>默认点数</span>
                <input
                    type="number"
                    value={settings.defaultNumber}
                    onChange={(e) => patch({ defaultNumber: Number(e.target.value) || 0 })}
                />
            </label>
            <label className="settings-row">
                <span>点数上限</span>
                <input
                    type="number"
                    min={0}
                    placeholder="0=不限"
                    value={settings.maxBet}
                    onChange={(e) => patch({ maxBet: Math.max(0, Number(e.target.value) || 0) })}
                />
            </label>
        </div>
    )
}
