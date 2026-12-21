import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { detectLang, type Lang } from './lib/i18n'

interface Prefs {
  lang: Lang
  /** the visitor's own birth year, if they chose to give it; kept on this device only */
  birthYear: number | null
  setLang: (lang: Lang) => void
  setBirthYear: (year: number | null) => void
}

export const usePrefs = create<Prefs>()(
  persist(
    (set) => ({
      lang: detectLang(),
      birthYear: null,
      setLang: (lang) => set({ lang }),
      setBirthYear: (birthYear) => set({ birthYear }),
    }),
    {
      name: 'name-age-prefs',
      // an explicit ?lang= in the link wins over a saved preference
      merge: (saved, current) => {
        const merged = { ...current, ...(saved as Partial<Prefs>) }
        const param = new URLSearchParams(location.search).get('lang')
        if (param === 'zh' || param === 'en') merged.lang = param
        return merged
      },
    },
  ),
)
