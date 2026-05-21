import { getJson, setJson } from '@/storage/adapter'
import { storageKeys } from '@/storage/keys'
import { DISCLAIMER_VERSION } from '@/constants/disclaimer'

interface DisclaimerRecord {
    version: number
    acceptedAt: number
}

export const disclaimerService = {
    isAccepted(): boolean {
        const record = getJson<DisclaimerRecord | null>(storageKeys.disclaimer, null)
        return record?.version === DISCLAIMER_VERSION
    },

    accept(): void {
        setJson(storageKeys.disclaimer, {
            version: DISCLAIMER_VERSION,
            acceptedAt: Date.now(),
        } satisfies DisclaimerRecord)
    },
}
