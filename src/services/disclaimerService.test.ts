import { describe, it, expect, beforeEach } from 'vitest'
import { disclaimerService } from './disclaimerService'
import { storageKeys } from '@/storage/keys'

describe('disclaimerService', () => {
    beforeEach(() => {
        localStorage.clear()
    })

    it('is not accepted initially', () => {
        expect(disclaimerService.isAccepted()).toBe(false)
    })

    it('persists acceptance to localStorage', () => {
        disclaimerService.accept()
        expect(disclaimerService.isAccepted()).toBe(true)
        expect(localStorage.getItem(storageKeys.disclaimer)).toBeTruthy()
    })
})
