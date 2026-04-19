import { useEffect, useState } from 'react'

export type AppLanguage = 'id' | 'en'

const LANGUAGE_STORAGE_KEY = 'app_language'
const LANGUAGE_EVENT_NAME = 'app-language-change'

export function useAppLanguage() {
  const [language, setLanguageState] = useState<AppLanguage>(() => readSavedLanguage())

  useEffect(() => {
    const handleLanguageChange = (event: Event) => {
      const customEvent = event as CustomEvent<AppLanguage>

      if (customEvent.detail === 'id' || customEvent.detail === 'en') {
        setLanguageState(customEvent.detail)
      }
    }

    window.addEventListener(LANGUAGE_EVENT_NAME, handleLanguageChange)

    return () => {
      window.removeEventListener(LANGUAGE_EVENT_NAME, handleLanguageChange)
    }
  }, [])

  function setLanguage(nextLanguage: AppLanguage) {
    setLanguageState(nextLanguage)
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage)
    window.dispatchEvent(new CustomEvent<AppLanguage>(LANGUAGE_EVENT_NAME, { detail: nextLanguage }))
  }

  return {
    language,
    setLanguage,
  }
}

function readSavedLanguage(): AppLanguage {
  if (typeof window === 'undefined') {
    return 'id'
  }

  const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)

  if (saved === 'id' || saved === 'en') {
    return saved
  }

  const browserLanguage = window.navigator.language.toLowerCase()
  return browserLanguage.startsWith('id') ? 'id' : 'en'
}