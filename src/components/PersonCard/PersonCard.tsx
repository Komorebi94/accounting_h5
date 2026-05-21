import type { Person } from '@/types/game'
import styles from './PersonCard.module.css'

const RESULT_LABELS: Record<string, string> = {
    win: '赢',
    win_double: '赢×2',
    lose: '输',
}

interface Props {
    person: Person
    needBanker: boolean
    results: Array<'win' | 'win_double' | 'lose'>
    allowNegative: boolean
    maxBet: number
    locked: boolean
    onUpdate: (patch: Partial<Person>) => void
    onRemove: () => void
    onSetBanker: () => void
}

function clampNumber(raw: number, allowNegative: boolean, maxBet: number): number {
    if (Number.isNaN(raw)) return 0
    let n = Math.round(raw)
    if (!allowNegative && n < 0) n = 0
    if (maxBet > 0 && n > maxBet) n = maxBet
    return n
}

export function PersonCard({
    person,
    needBanker,
    results,
    allowNegative,
    maxBet,
    locked,
    onUpdate,
    onRemove,
    onSetBanker,
}: Props) {
    const clamp = (n: number) => clampNumber(n, allowNegative, maxBet)

    const adjustNumber = (delta: number) => {
        onUpdate({ number: clamp(person.number + delta) })
    }

    const handleNumberInput = (value: string) => {
        if (value === '' || value === '-') {
            onUpdate({ number: 0 })
            return
        }
        onUpdate({ number: clamp(Number(value)) })
    }

    const toggleResult = (result: Person['result']) => {
        onUpdate({ result: person.result === result ? '' : result })
    }

    const isBankerOnly = person.isBanker && needBanker

    return (
        <div className={`${styles.card} ${person.isBanker ? styles.cardBanker : ''}`}>
            <div className={styles.topRow}>
                <input
                    className={styles.nameInput}
                    placeholder="姓名"
                    value={person.name}
                    disabled={locked}
                    onChange={(e) => onUpdate({ name: e.target.value })}
                />
                {needBanker && (
                    <button
                        type="button"
                        className={`${styles.bankerTag} ${person.isBanker ? styles.bankerTagActive : ''}`}
                        disabled={locked || person.isBanker}
                        onClick={onSetBanker}
                    >
                        {person.isBanker ? '庄' : '设庄'}
                    </button>
                )}
                {!locked && (
                    <button
                        type="button"
                        className={styles.removeBtn}
                        aria-label="移除"
                        onClick={onRemove}
                    >
                        ×
                    </button>
                )}
            </div>

            {isBankerOnly ? (
                <p className={styles.bankerRow}>点数由闲家结算自动计算</p>
            ) : (
                <div className={styles.bodyRow}>
                    <div className={styles.numberGroup}>
                        <button
                            type="button"
                            className={styles.numBtn}
                            disabled={locked}
                            aria-label="减少点数"
                            onClick={() => adjustNumber(-1)}
                        >
                            −
                        </button>
                        <input
                            type="number"
                            inputMode="numeric"
                            className={styles.numberInput}
                            value={person.number}
                            disabled={locked}
                            onChange={(e) => handleNumberInput(e.target.value)}
                            onBlur={(e) => handleNumberInput(e.target.value)}
                        />
                        <button
                            type="button"
                            className={styles.numBtn}
                            disabled={locked}
                            aria-label="增加点数"
                            onClick={() => adjustNumber(1)}
                        >
                            +
                        </button>
                    </div>
                    <div className={styles.resultGroup}>
                        {results.map((r) => (
                            <button
                                key={r}
                                type="button"
                                disabled={locked}
                                className={`${styles.resultBtn} ${
                                    person.result === r
                                        ? r === 'lose'
                                            ? styles.resultBtnLose
                                            : styles.resultBtnWin
                                        : ''
                                }`}
                                onClick={() => toggleResult(r)}
                            >
                                {RESULT_LABELS[r]}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
