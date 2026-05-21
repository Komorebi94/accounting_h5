import { useEffect, useRef, useState } from 'react'
import { usePlayMode } from '@/contexts/PlayModeContext'
import { useFeedback } from '@/contexts/FeedbackContext'
import { AddPersonDialog } from '@/components/AddPersonDialog/AddPersonDialog'
import { PersonCard } from '@/components/PersonCard/PersonCard'
import { usePlaySessionStore } from '@/stores/usePlaySessionStore'
import { DEFAULT_PERSON_NAMES } from '@/constants/defaults'
import { createId } from '@/utils/id'
import { vibrateShort } from '@/utils/vibrate'
import { SETTLE_ERROR_MESSAGES } from '@/types/game'
import type { Person } from '@/types/game'
import type { BankerZeroSumSettings } from '@/play-modes/banker-zero-sum/settings'
import styles from './RecordsPage.module.css'

export function RecordsPage() {
    const { modeId, plugin, settings, records, appendRound, clearRecords } = usePlayMode()
    const { toast, confirm } = useFeedback()
    const { recordsUi } = plugin
    const people = usePlaySessionStore((s) => s.people)
    const locked = usePlaySessionStore((s) => s.locked)
    const pickedName = usePlaySessionStore((s) => s.pickedName)
    const addPerson = usePlaySessionStore((s) => s.addPerson)
    const updatePerson = usePlaySessionStore((s) => s.updatePerson)
    const removePerson = usePlaySessionStore((s) => s.removePerson)
    const setLocked = usePlaySessionStore((s) => s.setLocked)
    const setPickedName = usePlaySessionStore((s) => s.setPickedName)
    const setPeople = usePlaySessionStore((s) => s.setPeople)
    const resetRoundMarks = usePlaySessionStore((s) => s.resetRoundMarks)
    const resetSession = usePlaySessionStore((s) => s.reset)

    const [addDialogOpen, setAddDialogOpen] = useState(false)
    const historyPrompted = useRef(false)

    const defaultNumber = settings.defaultNumber ?? 0
    const allowNegative =
        'allowNegative' in settings ? (settings as BankerZeroSumSettings).allowNegative : false
    const maxBet = settings.maxBet ?? 0
    const showPicker =
        recordsUi.showPicker &&
        'showPicker' in settings &&
        (settings as BankerZeroSumSettings).showPicker

    const existingNames = people.map((p) => p.name.trim()).filter(Boolean)
    const hasPeople = people.length > 0

    useEffect(() => {
        document.documentElement.style.setProperty(
            '--records-dock-height',
            hasPeople ? 'var(--records-dock-double)' : 'var(--records-dock-single)',
        )
    }, [hasPeople])

    useEffect(() => {
        if (historyPrompted.current || people.length > 0 || records.length === 0) return
        historyPrompted.current = true
        void (async () => {
            const ok = await confirm({
                title: '清理历史数据',
                message: '检测到存在历史记录，但当前没有人员。是否删除本玩法的历史数据？',
                confirmText: '删除',
                cancelText: '保留',
                danger: true,
            })
            if (ok) {
                clearRecords()
                toast('已删除历史数据', 'success')
            }
        })()
    }, [people.length, records.length, clearRecords, confirm, toast])

    const createPerson = (name: string): Person => ({
        id: createId(),
        name,
        number: defaultNumber,
        isBanker: recordsUi.needBanker && people.length === 0,
        result: '',
    })

    const handleAddConfirm = (name: string) => {
        const needBanker = recordsUi.needBanker && !people.some((p) => p.isBanker)
        addPerson({ ...createPerson(name), isBanker: needBanker })
    }

    const handleAddDefaults = () => {
        const exists = new Set(existingNames)
        let added = 0
        let needBanker = recordsUi.needBanker && !people.some((p) => p.isBanker)
        for (const name of DEFAULT_PERSON_NAMES) {
            if (!exists.has(name)) {
                addPerson({ ...createPerson(name), isBanker: needBanker })
                needBanker = false
                exists.add(name)
                added++
            }
        }
        toast(added ? `已添加 ${added} 人` : '默认人员已存在', added ? 'success' : 'info')
    }

    const handleClearAll = async () => {
        if (!people.length) {
            toast('当前没有可移除的人员')
            return
        }
        const ok = await confirm({
            title: '一键移除',
            message: '确定移除当前所有人员？本局设置将清空。',
            confirmText: '移除',
            danger: true,
        })
        if (!ok) return
        resetSession()
        toast('已移除所有人员', 'success')
    }

    const handleSetBanker = (id: string) => {
        setPeople(people.map((p) => ({ ...p, isBanker: p.id === id })))
    }

    const handlePick = () => {
        const names = people.map((p) => p.name).filter(Boolean)
        if (!names.length) {
            toast('请先添加人员')
            return
        }
        setPickedName(names[Math.floor(Math.random() * names.length)])
    }

    const handleToggleLock = () => {
        setLocked(!locked)
        toast(locked ? '已解锁' : '已锁定', 'info')
    }

    const handleResetRound = () => {
        resetRoundMarks()
        toast('已重置本局输赢状态', 'success')
    }

    const handleSettle = () => {
        const err = plugin.validate(people, { modeId, settings })
        if (err) {
            toast(SETTLE_ERROR_MESSAGES[err], 'error')
            return
        }
        try {
            const round = plugin.buildRound(people, { modeId, settings })
            appendRound(round)
            if (settings.vibrateOnSettle) vibrateShort()
            setLocked(true)
            toast('本局已结算', 'success')
        } catch {
            toast('结算失败', 'error')
        }
    }

    const handleNewRound = async () => {
        const ok = await confirm({
            title: '开始新一局',
            message: '将清空当前所有人员，确定继续？',
            confirmText: '确定',
        })
        if (!ok) return
        resetSession()
    }

    return (
        <div className={styles.page}>
            <div className={`${styles.sessionBadge} ${locked ? styles.sessionBadgeLocked : ''}`}>
                {locked ? '✓ 本局已结算 · 可解锁继续编辑' : `进行中 · ${people.length} 人`}
            </div>

            {showPicker && (
                <div className={styles.pickCard}>
                    <div className={styles.pickLeft}>
                        <span className={styles.pickLabel}>本次随机选中</span>
                        {pickedName ? (
                            <span className={styles.pickName}>{pickedName}</span>
                        ) : (
                            <span className={styles.pickEmpty}>尚未选择</span>
                        )}
                    </div>
                    <button
                        type="button"
                        className={styles.pickBtn}
                        disabled={!people.length}
                        onClick={handlePick}
                    >
                        {people.length ? '随机选人' : '先添加人员'}
                    </button>
                </div>
            )}

            {hasPeople && (
                <div className={styles.listHeader}>
                    <span className={styles.listTitle}>参与人员</span>
                    <span className={styles.listCount}>{people.length} 人</span>
                </div>
            )}

            {people.map((person) => (
                <PersonCard
                    key={person.id}
                    person={person}
                    needBanker={recordsUi.needBanker}
                    results={recordsUi.results}
                    allowNegative={allowNegative}
                    maxBet={maxBet}
                    locked={locked}
                    onUpdate={(patch) => updatePerson(person.id, patch)}
                    onRemove={() => {
                        if (person.name === pickedName) setPickedName('')
                        removePerson(person.id)
                    }}
                    onSetBanker={() => handleSetBanker(person.id)}
                />
            ))}

            {!people.length && (
                <div className="empty-hint">
                    <div className="empty-icon">👥</div>
                    <p>添加参与人员，标记输赢后结算</p>
                    <p style={{ fontSize: 13, marginTop: 8 }}>使用底部按钮添加或一键添加</p>
                </div>
            )}

            <div className={styles.dockSpacer} aria-hidden />

            <div className={styles.bottomDock}>
                {hasPeople && (
                    <div className={styles.actionRow}>
                        <button type="button" className={styles.dockBtn} onClick={handleToggleLock}>
                            {locked ? '解锁' : '锁定'}
                        </button>
                        <button
                            type="button"
                            className={`${styles.dockBtn} ${styles.dockBtnPrimary}`}
                            onClick={handleSettle}
                        >
                            结算
                        </button>
                        <button type="button" className={styles.dockBtn} onClick={handleResetRound}>
                            重置
                        </button>
                        {locked && (
                            <button
                                type="button"
                                className={styles.dockBtn}
                                onClick={handleNewRound}
                            >
                                新局
                            </button>
                        )}
                    </div>
                )}
                <div className={styles.personRow}>
                    <button
                        type="button"
                        className={`${styles.dockBtn} ${styles.dockBtnPrimary}`}
                        onClick={() => setAddDialogOpen(true)}
                    >
                        添加人员
                    </button>
                    <button
                        type="button"
                        className={`${styles.dockBtn} ${styles.dockBtnAccent}`}
                        onClick={handleAddDefaults}
                    >
                        一键添加
                    </button>
                    <button
                        type="button"
                        className={`${styles.dockBtn} ${styles.dockBtnWarn}`}
                        onClick={handleClearAll}
                    >
                        一键移除
                    </button>
                </div>
            </div>

            <AddPersonDialog
                open={addDialogOpen}
                existingNames={existingNames}
                onClose={() => setAddDialogOpen(false)}
                onConfirm={handleAddConfirm}
            />
        </div>
    )
}
