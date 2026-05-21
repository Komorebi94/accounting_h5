export function getJson<T>(key: string, fallback: T): T {
    try {
        const raw = localStorage.getItem(key)
        if (raw == null) return fallback
        return (JSON.parse(raw) as T) ?? fallback
    } catch {
        return fallback
    }
}

export function setJson<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value))
}
