import { usePlayMode } from '@/contexts/PlayModeContext'
import { useFeedback } from '@/contexts/FeedbackContext'
import { aggregateByPerson } from '@/domain/aggregate'
import { RoundDetailTable } from '@/components/RoundDetailTable/RoundDetailTable'
import styles from './StatisticsPage.module.css'

export function StatisticsPage() {
    const { records, clearRecords } = usePlayMode()
    const { confirm, toast } = useFeedback()
    const stats = aggregateByPerson(records)

    const handleClear = async () => {
        const ok = await confirm({
            title: '清空历史',
            message: '确定清空本玩法的历史记录？此操作不可恢复。',
            confirmText: '清空',
            danger: true,
        })
        if (!ok) return
        clearRecords()
        toast('已清空本玩法历史', 'success')
    }

    return (
        <div className="page">
            <h2 className="page-title">统计</h2>
            <p className="page-desc">仅展示本玩法的历史数据</p>

            {stats.length === 0 ? (
                <div className="empty-hint">
                    <div className="empty-icon">📊</div>
                    <p>暂无统计数据</p>
                    <p style={{ fontSize: 13, marginTop: 8 }}>完成记账结算后将在此汇总</p>
                </div>
            ) : (
                <div className={styles.summaryGrid}>
                    {stats.map((s, i) => (
                        <div key={s.name} className={styles.statCard}>
                            <span className={`${styles.rank} ${i < 3 ? styles.rankTop : ''}`}>
                                {i + 1}
                            </span>
                            <div className={styles.statInfo}>
                                <p className={styles.statName}>{s.name}</p>
                                <p className={styles.statMeta}>
                                    {s.rounds} 局 · 赢 {s.winCount} · 输 {s.loseCount}
                                </p>
                            </div>
                            <span
                                className={`${styles.statTotal} ${
                                    s.total > 0
                                        ? 'amount-positive'
                                        : s.total < 0
                                          ? 'amount-negative'
                                          : ''
                                }`}
                            >
                                {s.total > 0 ? '+' : ''}
                                {s.total}
                            </span>
                        </div>
                    ))}
                </div>
            )}

            <div className={styles.sectionHead}>
                <h3 className={styles.sectionTitle}>历史明细</h3>
                {records.length > 0 && (
                    <span className={styles.recordCount}>共 {records.length} 局</span>
                )}
            </div>
            <RoundDetailTable records={records} />

            {records.length > 0 && (
                <button type="button" className={styles.floatClear} onClick={handleClear}>
                    清空
                </button>
            )}

            <div className={styles.clearZone}>
                <button type="button" className="btn btn-danger btn-block" onClick={handleClear}>
                    清空本玩法历史
                </button>
            </div>
        </div>
    )
}
