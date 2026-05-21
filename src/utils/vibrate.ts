export function vibrateShort(): void {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(50)
    }
}
