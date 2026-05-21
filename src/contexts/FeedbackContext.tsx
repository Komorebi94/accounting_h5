import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import styles from './FeedbackContext.module.css'

type ToastType = 'info' | 'success' | 'error'

interface ToastItem {
    id: number
    message: string
    type: ToastType
}

interface AlertOptions {
    title?: string
    message: string
    confirmText?: string
}

interface ConfirmOptions {
    title?: string
    message: string
    confirmText?: string
    cancelText?: string
    danger?: boolean
}

interface FeedbackContextValue {
    toast: (message: string, type?: ToastType) => void
    alert: (options: AlertOptions | string) => Promise<void>
    confirm: (options: ConfirmOptions | string) => Promise<boolean>
}

const FeedbackCtx = createContext<FeedbackContextValue | null>(null)

export function FeedbackProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([])
    const [alertState, setAlertState] = useState<AlertOptions | null>(null)
    const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null)
    const toastId = useRef(0)
    const alertResolve = useRef<(() => void) | null>(null)
    const confirmResolve = useRef<((v: boolean) => void) | null>(null)

    const toast = useCallback((message: string, type: ToastType = 'info') => {
        const id = ++toastId.current
        setToasts((list) => [...list, { id, message, type }])
        setTimeout(() => {
            setToasts((list) => list.filter((t) => t.id !== id))
        }, 2200)
    }, [])

    const alert = useCallback((options: AlertOptions | string) => {
        const opts = typeof options === 'string' ? { message: options } : options
        return new Promise<void>((resolve) => {
            alertResolve.current = resolve
            setAlertState(opts)
        })
    }, [])

    const confirm = useCallback((options: ConfirmOptions | string) => {
        const opts = typeof options === 'string' ? { message: options } : options
        return new Promise<boolean>((resolve) => {
            confirmResolve.current = resolve
            setConfirmState(opts)
        })
    }, [])

    const closeAlert = () => {
        setAlertState(null)
        alertResolve.current?.()
        alertResolve.current = null
    }

    const closeConfirm = (result: boolean) => {
        setConfirmState(null)
        confirmResolve.current?.(result)
        confirmResolve.current = null
    }

    const toastClass = (type: ToastType) => {
        if (type === 'success') return styles.toastSuccess
        if (type === 'error') return styles.toastError
        return styles.toastInfo
    }

    return (
        <FeedbackCtx.Provider value={{ toast, alert, confirm }}>
            {children}

            {toasts.length > 0 && (
                <div className={styles.toastHost}>
                    {toasts.map((t) => (
                        <div key={t.id} className={`${styles.toast} ${toastClass(t.type)}`}>
                            {t.message}
                        </div>
                    ))}
                </div>
            )}

            {alertState && (
                <div className={styles.overlay} onClick={closeAlert}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        {alertState.title && (
                            <h3 className={styles.modalTitle}>{alertState.title}</h3>
                        )}
                        <p className={styles.modalMessage}>{alertState.message}</p>
                        <div className={styles.modalActions}>
                            <button
                                type="button"
                                className={`${styles.modalBtn} ${styles.modalBtnConfirm}`}
                                onClick={closeAlert}
                            >
                                {alertState.confirmText ?? '知道了'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {confirmState && (
                <div className={styles.overlay} onClick={() => closeConfirm(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h3 className={styles.modalTitle}>{confirmState.title ?? '请确认'}</h3>
                        <p className={styles.modalMessage}>{confirmState.message}</p>
                        <div className={styles.modalActions}>
                            <button
                                type="button"
                                className={`${styles.modalBtn} ${styles.modalBtnCancel}`}
                                onClick={() => closeConfirm(false)}
                            >
                                {confirmState.cancelText ?? '取消'}
                            </button>
                            <button
                                type="button"
                                className={`${styles.modalBtn} ${
                                    confirmState.danger
                                        ? styles.modalBtnDanger
                                        : styles.modalBtnConfirm
                                }`}
                                onClick={() => closeConfirm(true)}
                            >
                                {confirmState.confirmText ?? '确定'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </FeedbackCtx.Provider>
    )
}

export function useFeedback(): FeedbackContextValue {
    const ctx = useContext(FeedbackCtx)
    if (!ctx) throw new Error('useFeedback must be used within FeedbackProvider')
    return ctx
}
