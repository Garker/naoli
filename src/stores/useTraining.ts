import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Preferences, Training } from '@/types'
type Store = {
  records: Training[]
  prefs: Preferences
  update: (value: Partial<Preferences>) => void
  save: (value: Training) => void
  clear: () => void
}
export const useStorageError = create<boolean>(() => false)
const warn = () => useStorageError.setState(true)
export const useTraining = create<Store>()(
  persist(
    (set) => ({
      records: [],
      prefs: {
        theme: '跟随系统',
        sound: true,
        stroop: '普通',
        schulte: '标准',
        aim: '普通',
        gonogo: '普通',
        choice: '普通',
      },
      update: (value) => set((s) => ({ prefs: { ...s.prefs, ...value } })),
      save: (record) => set((s) => ({ records: [record, ...s.records] })),
      clear: () => set({ records: [] }),
    }),
    {
      name: 'naoli-v1',
      merge: (saved, current) => {
        const previous = saved as Partial<Pick<Store, 'records' | 'prefs'>> | undefined
        return {
          ...current,
          records: previous?.records ?? current.records,
          prefs: { ...current.prefs, ...previous?.prefs },
        }
      },
      storage: createJSONStorage(() => ({
        getItem(key) {
          try {
            return localStorage.getItem(key)
          } catch {
            warn()
            return null
          }
        },
        setItem(key, value) {
          try {
            localStorage.setItem(key, value)
            useStorageError.setState(false)
          } catch {
            warn()
          }
        },
        removeItem(key) {
          try {
            localStorage.removeItem(key)
          } catch {
            warn()
          }
        },
      })),
      onRehydrateStorage: () => (_, error) => {
        if (error) warn()
      },
    },
  ),
)
