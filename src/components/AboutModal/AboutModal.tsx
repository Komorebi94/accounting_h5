import styles from './AboutModal.module.css'

interface Props {
    open: boolean
    onClose: () => void
}

export function AboutModal({ open, onClose }: Props) {
    if (!open) return null

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.logo}>记</div>
                <h2 className={styles.title}>记分助手</h2>
                <p className={styles.version}>v1.0</p>
                <p className={styles.desc}>
                    纯前端 Web
                    记局工具，数据保存在本地浏览器，无需账号、无需联网。使用即表示您已阅读并同意「免责声明」。
                </p>
                <ul className={styles.guide}>
                    <li>首页选择玩法，在「记账」页添加人员、标记输赢后点击结算。</li>
                    <li>支持锁定防误触、重置本局（保留人员）、一键添加默认四人。</li>
                    <li>「统计」页查看汇总与每局明细；「设置」页调整本玩法规则。</li>
                    <li>首页「数据管理」可复制到剪贴板或导出 JSON 备份。</li>
                </ul>
                <button type="button" className={styles.closeBtn} onClick={onClose}>
                    知道了
                </button>
            </div>
        </div>
    )
}
