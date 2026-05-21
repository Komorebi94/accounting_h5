import { useState } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { DisclaimerModal } from '@/components/DisclaimerModal/DisclaimerModal'
import { GameLayout } from '@/layouts/GameLayout'
import { HomePage } from '@/pages/HomePage/HomePage'
import { RecordsPage } from '@/pages/RecordsPage/RecordsPage'
import { StatisticsPage } from '@/pages/StatisticsPage/StatisticsPage'
import { SettingsPage } from '@/pages/SettingsPage/SettingsPage'
import { FeedbackProvider } from '@/contexts/FeedbackContext'
import { disclaimerService } from '@/services/disclaimerService'

export function App() {
    const [disclaimerAccepted, setDisclaimerAccepted] = useState(() =>
        disclaimerService.isAccepted(),
    )

    const handleAcceptDisclaimer = () => {
        disclaimerService.accept()
        setDisclaimerAccepted(true)
    }

    if (!disclaimerAccepted) {
        return <DisclaimerModal mode="gate" onAccept={handleAcceptDisclaimer} />
    }

    return (
        <FeedbackProvider>
            <HashRouter>
                <div className="app-shell">
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/game/:modeId" element={<GameLayout />}>
                            <Route index element={<Navigate to="records" replace />} />
                            <Route path="records" element={<RecordsPage />} />
                            <Route path="statistics" element={<StatisticsPage />} />
                            <Route path="settings" element={<SettingsPage />} />
                        </Route>
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </div>
            </HashRouter>
        </FeedbackProvider>
    )
}
