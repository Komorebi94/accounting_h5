import { useEffect } from 'react'
import { NavLink, Outlet, useNavigate, useParams } from 'react-router-dom'
import { PlayModeProvider } from '@/contexts/PlayModeContext'
import { useFeedback } from '@/contexts/FeedbackContext'
import { playModeRegistry } from '@/services/playModeRegistry'
import { usePlaySessionStore } from '@/stores/usePlaySessionStore'
import { IconChevronLeft, IconRecords, IconSettings, IconStats } from '@/components/ui/icons'
import styles from './GameLayout.module.css'

const TABS = [
    { path: 'records', label: '记账', Icon: IconRecords },
    { path: 'statistics', label: '统计', Icon: IconStats },
    { path: 'settings', label: '设置', Icon: IconSettings },
] as const

export function GameLayout() {
    const { modeId = '' } = useParams<{ modeId: string }>()
    const navigate = useNavigate()
    const { confirm } = useFeedback()
    const resetSession = usePlaySessionStore((s) => s.reset)
    const hasPeople = usePlaySessionStore((s) => s.people.length > 0)

    const plugin = playModeRegistry.get(modeId)

    useEffect(() => {
        if (!playModeRegistry.isValid(modeId)) {
            navigate('/', { replace: true })
        }
        return () => {
            resetSession()
        }
    }, [modeId, navigate, resetSession])

    if (!plugin || !playModeRegistry.isValid(modeId)) {
        return null
    }

    const base = `/game/${modeId}`

    const handleBack = async () => {
        if (hasPeople) {
            const ok = await confirm({
                title: '离开玩法',
                message: '当前局内人员未结算，确定返回首页？',
                confirmText: '离开',
            })
            if (!ok) return
        }
        resetSession()
        navigate('/')
    }

    const tabLink = (path: string) => `${base}/${path}`

    const renderTabs = (className: string) => (
        <nav className={className}>
            {TABS.map((tab) => (
                <NavLink
                    key={tab.path}
                    to={tabLink(tab.path)}
                    className={({ isActive }) =>
                        `${styles.tabItem} ${isActive ? styles.tabItemActive : ''}`
                    }
                >
                    <tab.Icon className={styles.tabIcon} />
                    {tab.label}
                </NavLink>
            ))}
        </nav>
    )

    return (
        <PlayModeProvider modeId={modeId} plugin={plugin}>
            <div className={styles.layout}>
                <header className={styles.header}>
                    <button type="button" className={styles.backBtn} onClick={handleBack}>
                        <IconChevronLeft className={styles.backIcon} />
                        返回
                    </button>
                    <h1 className={styles.title}>{plugin.meta.label}</h1>
                    <div className={styles.headerSpacer} />
                </header>
                <div className={styles.body}>
                    {renderTabs(styles.tabsDesktop)}
                    <main className={styles.content}>
                        <Outlet />
                    </main>
                </div>
                {renderTabs(styles.tabsMobile)}
            </div>
        </PlayModeProvider>
    )
}
