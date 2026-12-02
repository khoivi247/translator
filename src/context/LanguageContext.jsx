import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import vi from '../i18n/vi'
import en from '../i18n/en'

const translations = { vi, en }

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      return localStorage.getItem('khoividev_lang') || 'vi'
    } catch {
      return 'vi'
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('khoividev_lang', lang)
    } catch {
      // localStorage unavailable
    }
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((l) => {
    if (translations[l]) {
      setLangState(l)
    }
  }, [])

  const t = useCallback(
    (path, fallback) => {
      const keys = path.split('.')
      let result = translations[lang]
      for (const key of keys) {
        if (result && typeof result === 'object' && key in result) {
          result = result[key]
        } else {
          return fallback ?? path
        }
      }
      if (typeof result === 'string') {
        return result
      }
      if (Array.isArray(result)) {
        return result
      }
      return fallback ?? path
    },
    [lang]
  )

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return ctx
}

export default LanguageContext
