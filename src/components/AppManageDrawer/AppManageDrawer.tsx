import { useRef } from 'react'
import { useFeedback } from '@/contexts/FeedbackContext'
import { exportAll, importAll, clearAllModes } from '@/services/appDataService'
import { copyToClipboard } from '@/utils/clipboard'
import styles from './AppManageDrawer.module.css'

interface Props {
    open: boolean
    onClose: () => void
    onDataChange: () => void
}

export function AppManageDrawer({ open, onClose, onDataChange }: Props) {
    const fileRef = useRef<HTMLInputElement>(null)
    const { toast, alert, confirm } = useFeedback()

    if (!open) return null

    const handleExport = () => {
        const bundle = exportAll()
        const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `accounting_h5_export_${Date.now()}.json`
        a.click()
        URL.revokeObjectURL(url)
        toast('已开始下载 JSON 文件', 'success')
    }

    const handleCopyClipboard = async () => {
        const bundle = exportAll()
        const ok = await copyToClipboard(JSON.stringify(bundle, null, 2))
        toast(ok ? '已复制到剪贴板' : '复制失败，请手动导出文件', ok ? 'success' : 'error')
    }

    const handleImport = () => fileRef.current?.click()

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        const reader = new FileReader()
        reader.onload = async () => {
            try {
                const bundle = JSON.parse(reader.result as string)
                if (!bundle?.modes || !bundle?.meta) {
                    await alert({
                        title: '导入失败',
                        message: '文件格式不正确，请选择本应用导出的 JSON 文件。',
                    })
                    return
                }
                importAll(bundle)
                onDataChange()
                await alert({
                    title: '导入成功',
                    message: '数据已写入本地，各玩法记录与设置已更新。',
                })
                onClose()
            } catch {
                await alert({ title: '导入失败', message: '无法解析文件，请检查内容是否完整。' })
            }
        }
        reader.readAsText(file)
        e.target.value = ''
    }

    const handleClear = async () => {
        const ok = await confirm({
            title: '清空全部数据',
            message: '将删除所有玩法的记录与设置，仅影响本机，且不可恢复。',
            confirmText: '清空',
            danger: true,
        })
        if (!ok) return
        clearAllModes()
        onDataChange()
        toast('已清空全部数据', 'success')
        onClose()
    }

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.drawer} onClick={(e) => e.stopPropagation()}>
                <div className={styles.handle} />
                <h2 className={styles.drawerTitle}>数据管理</h2>
                <p className={styles.drawerDesc}>导出、导入或清空全部玩法数据</p>
                <button type="button" className={styles.actionBtn} onClick={handleCopyClipboard}>
                    📋 复制到剪贴板
                </button>
                <button type="button" className={styles.actionBtn} onClick={handleExport}>
                    📤 导出 JSON 文件
                </button>
                <button type="button" className={styles.actionBtn} onClick={handleImport}>
                    📥 从文件导入
                </button>
                <input
                    ref={fileRef}
                    type="file"
                    accept=".json,application/json"
                    hidden
                    onChange={handleFile}
                />
                <button
                    type="button"
                    className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                    onClick={handleClear}
                >
                    🗑️ 清空所有数据
                </button>
                <button
                    type="button"
                    className={`${styles.actionBtn} ${styles.closeBtn}`}
                    onClick={onClose}
                >
                    取消
                </button>
            </div>
        </div>
    )
}
