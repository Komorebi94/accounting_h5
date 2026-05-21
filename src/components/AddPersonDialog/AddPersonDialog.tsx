import { useEffect, useRef, useState } from 'react'
import styles from './AddPersonDialog.module.css'

interface Props {
    open: boolean
    existingNames: string[]
    onClose: () => void
    onConfirm: (name: string) => void
}

export function AddPersonDialog({ open, existingNames, onClose, onConfirm }: Props) {
    const [name, setName] = useState('')
    const [error, setError] = useState('')
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (open) {
            setName('')
            setError('')
            setTimeout(() => inputRef.current?.focus(), 100)
        }
    }, [open])

    if (!open) return null

    const handleConfirm = () => {
        const trimmed = name.trim()
        if (!trimmed) {
            setError('请输入姓名')
            return
        }
        if (existingNames.includes(trimmed)) {
            setError('该人员已存在')
            return
        }
        onConfirm(trimmed)
        onClose()
    }

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
                <h3 className={styles.title}>添加人员</h3>
                <input
                    ref={inputRef}
                    className={styles.input}
                    placeholder="请输入人名"
                    maxLength={12}
                    value={name}
                    onChange={(e) => {
                        setName(e.target.value)
                        setError('')
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleConfirm()}
                />
                <span className={styles.error}>{error}</span>
                <div className={styles.actions}>
                    <button
                        type="button"
                        className={`${styles.btn} ${styles.cancel}`}
                        onClick={onClose}
                    >
                        取消
                    </button>
                    <button
                        type="button"
                        className={`${styles.btn} ${styles.confirm}`}
                        onClick={handleConfirm}
                    >
                        确定
                    </button>
                </div>
            </div>
        </div>
    )
}
