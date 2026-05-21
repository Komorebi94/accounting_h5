import type { PlayModeMeta } from '@/play-modes/types'
import { IconChevronRight } from '@/components/ui/icons'
import styles from './ModeCard.module.css'

const MODE_ICONS: Record<string, string> = {
    banker_zero_sum: '庄',
    free_for_all: '战',
}

interface Props {
    meta: PlayModeMeta
    roundCount: number
    onClick: () => void
}

export function ModeCard({ meta, roundCount, onClick }: Props) {
    return (
        <button
            type="button"
            className={styles.card}
            style={{ '--accent': meta.theme?.accent } as React.CSSProperties}
            onClick={onClick}
        >
            <div className={styles.icon}>{MODE_ICONS[meta.id] ?? '玩'}</div>
            <div className={styles.body}>
                <div className={styles.titleRow}>
                    <h3 className={styles.label}>{meta.label}</h3>
                    {roundCount > 0 && <span className={styles.meta}>已记 {roundCount} 局</span>}
                </div>
                <p className={styles.desc}>{meta.description}</p>
            </div>
            <span className={styles.arrow}>
                <IconChevronRight />
            </span>
        </button>
    )
}
