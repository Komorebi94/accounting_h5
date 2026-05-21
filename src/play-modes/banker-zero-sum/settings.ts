export interface BankerZeroSumSettings {
    vibrateOnSettle: boolean
    showPicker: boolean
    defaultNumber: number
    allowNegative: boolean
    maxBet: number
}

export const DEFAULT_BANKER_ZERO_SUM_SETTINGS: BankerZeroSumSettings = {
    vibrateOnSettle: true,
    showPicker: true,
    defaultNumber: 0,
    allowNegative: false,
    maxBet: 0,
}
