import type { Round } from '@/types/game'
import styles from './RoundDetailTable.module.css'

interface Props {
    records: Round[]
}

function formatRoundIndexTime(round: Round, index: number, total: number): string {
    const d = new Date(round.createdAt)
    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`)
    const date = `${d.getMonth() + 1}/${d.getDate()}`
    const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`
    return `第${total - index}局\n${time}\n${date}`
}

export function RoundDetailTable({ records }: Props) {
    const sorted = [...records].sort((a, b) => b.createdAt - a.createdAt)

    if (!sorted.length) {
        return <p className={styles.empty}>暂无历史记录</p>
    }

    return (
        <div className={styles.wrap}>
            <div className={styles.table}>
                <div className={styles.thead}>
                    <span className={`${styles.th} ${styles.colIndex}`}>局 / 时间</span>
                    <span className={styles.th}>姓名</span>
                    <span className={styles.th}>庄</span>
                    <span className={styles.th}>下注</span>
                    <span className={styles.th}>盈亏</span>
                </div>
                {sorted.map((round, idx) => (
                    <div key={round.id} className={styles.roundGroup}>
                        <div className={styles.cellIndex}>
                            {formatRoundIndexTime(round, idx, sorted.length)}
                        </div>
                        <div className={styles.roundRows}>
                            {round.people.map((p) => (
                                <div key={p.id} className={styles.dataRow}>
                                    <span
                                        className={`${styles.td} ${styles.colName} ${p.isBanker ? styles.nameBanker : ''}`}
                                    >
                                        {p.name || '—'}
                                    </span>
                                    <span className={styles.td}>{p.isBanker ? '庄' : '—'}</span>
                                    <span className={styles.td}>{p.isBanker ? '—' : p.number}</span>
                                    <span
                                        className={`${styles.td} ${
                                            p.delta > 0
                                                ? styles.positive
                                                : p.delta < 0
                                                  ? styles.negative
                                                  : ''
                                        }`}
                                    >
                                        {p.delta > 0 ? '+' : ''}
                                        {p.delta}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
