import styles from './DisclaimerModal.module.css'

export function DisclaimerContent() {
    return (
        <div className={styles.content}>
            <p>
                本应用「记分助手」仅为个人或朋友间日常娱乐记账的辅助工具，不提供任何形式的赌博、博彩或金融服务。
            </p>
            <p>
                所有数据均保存在您本机浏览器中，开发者不收集、不上传、不备份您的记账内容。清除浏览器数据或更换设备可能导致记录丢失，请自行做好导出备份。
            </p>
            <p>
                应用内的点数、输赢统计等结果由您自行录入与结算规则计算得出，仅供参考，不构成任何法律、财务或投资建议。
            </p>
            <p>
                请遵守所在地法律法规，理性娱乐，切勿参与违法违规活动。因使用本应用所产生的任何纠纷或损失，由使用者自行承担，开发者不承担相关责任。
            </p>
        </div>
    )
}

interface ViewProps {
    mode: 'view'
    open: boolean
    onClose: () => void
}

interface GateProps {
    mode: 'gate'
    onAccept: () => void
}

type Props = ViewProps | GateProps

export function DisclaimerModal(props: Props) {
    if (props.mode === 'view' && !props.open) return null

    const isGate = props.mode === 'gate'

    return (
        <div
            className={`${styles.overlay} ${isGate ? styles.overlayGate : ''}`}
            onClick={isGate ? undefined : props.onClose}
        >
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <h2 className={styles.title}>免责声明</h2>
                {isGate && <p className={styles.gateHint}>使用前请仔细阅读并同意以下条款</p>}
                <DisclaimerContent />
                {isGate ? (
                    <button type="button" className={styles.acceptBtn} onClick={props.onAccept}>
                        同意并继续使用
                    </button>
                ) : (
                    <button type="button" className={styles.closeBtn} onClick={props.onClose}>
                        关闭
                    </button>
                )}
            </div>
        </div>
    )
}
