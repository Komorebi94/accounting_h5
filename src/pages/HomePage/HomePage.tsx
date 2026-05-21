import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ModeCard } from '@/components/ModeCard/ModeCard'
import { AppManageDrawer } from '@/components/AppManageDrawer/AppManageDrawer'
import { AboutModal } from '@/components/AboutModal/AboutModal'
import { DisclaimerModal } from '@/components/DisclaimerModal/DisclaimerModal'
import { IconChevronRight } from '@/components/ui/icons'
import { playModeRegistry } from '@/services/playModeRegistry'
import { playDataService } from '@/services/playDataService'
import { appMetaService } from '@/services/appMetaService'
import type { ModeId } from '@/play-modes/types'
import styles from './HomePage.module.css'

export function HomePage() {
    const navigate = useNavigate()
    const [, tick] = useState(0)
    const refresh = useCallback(() => tick((n) => n + 1), [])
    const [drawerOpen, setDrawerOpen] = useState(false)
    const [aboutOpen, setAboutOpen] = useState(false)
    const [disclaimerOpen, setDisclaimerOpen] = useState(false)

    const meta = appMetaService.get()
    const lastPlugin = meta.lastModeId ? playModeRegistry.get(meta.lastModeId) : undefined

    const enterMode = (id: ModeId) => {
        appMetaService.setLastModeId(id)
        navigate(`/game/${id}/records`)
    }

    return (
        <div className={styles.home}>
            <div className={styles.scroll}>
                <header className={styles.hero}>
                    <div className={styles.heroInner}>
                        <h1 className={styles.appTitle}>记分助手</h1>
                        <p className={styles.subtitle}>选择记分玩法，每种玩法独立记账与统计</p>
                    </div>
                </header>

                {lastPlugin && (
                    <button
                        type="button"
                        className={styles.continueCard}
                        onClick={() => enterMode(lastPlugin.meta.id)}
                    >
                        <div className={styles.continueLeft}>
                            <div className={styles.continueLabel}>继续上次</div>
                            <div className={styles.continueName}>{lastPlugin.meta.label}</div>
                        </div>
                        <span className={styles.continueArrow}>
                            <IconChevronRight />
                        </span>
                    </button>
                )}

                <h2 className={styles.sectionLabel}>选择玩法</h2>

                <div className={styles.list}>
                    {playModeRegistry.list().map((plugin) => (
                        <ModeCard
                            key={plugin.meta.id}
                            meta={plugin.meta}
                            roundCount={playDataService.getRecords(plugin.meta.id).length}
                            onClick={() => enterMode(plugin.meta.id)}
                        />
                    ))}
                </div>
            </div>

            <footer className={styles.bottomBar}>
                <div className={styles.footerActions}>
                    <button
                        type="button"
                        className={styles.footerBtn}
                        onClick={() => setDrawerOpen(true)}
                    >
                        <span className={styles.footerIcon}>📦</span>
                        数据管理
                    </button>
                    <button
                        type="button"
                        className={styles.footerBtn}
                        onClick={() => setAboutOpen(true)}
                    >
                        <span className={styles.footerIcon}>ℹ️</span>
                        关于
                    </button>
                    <button
                        type="button"
                        className={styles.footerBtn}
                        onClick={() => setDisclaimerOpen(true)}
                    >
                        <span className={styles.footerIcon}>📋</span>
                        免责声明
                    </button>
                </div>
            </footer>

            <AppManageDrawer
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                onDataChange={refresh}
            />
            <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
            <DisclaimerModal
                mode="view"
                open={disclaimerOpen}
                onClose={() => setDisclaimerOpen(false)}
            />
        </div>
    )
}
