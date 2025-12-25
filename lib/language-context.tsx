"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { type Language, translations, type Translations } from "./translations"
import { LanguageSelectionModal } from "@/components/language-selection-modal"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: Translations
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en")
  const [mounted, setMounted] = useState(false)
  const [showLanguageModal, setShowLanguageModal] = useState(false)

  useEffect(() => {
    try {
      const savedLanguage = localStorage.getItem("agriprice-language") as Language
      if (savedLanguage && translations[savedLanguage]) {
        setLanguageState(savedLanguage)
      } else {
        setShowLanguageModal(true)
      }
    } catch (error) {
      console.error("Error loading language from localStorage:", error)
    }
    setMounted(true)
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    try {
      localStorage.setItem("agriprice-language", lang)
    } catch (error) {
      console.error("Error saving language to localStorage:", error)
    }
  }

  const handleLanguageSelection = (lang: Language) => {
    setLanguage(lang)
    setShowLanguageModal(false)
  }

  const t = translations[language]

  if (!mounted) {
    return (
      <LanguageContext.Provider value={{ language: "en", setLanguage, t: translations.en }}>
        {children}
      </LanguageContext.Provider>
    )
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {showLanguageModal && <LanguageSelectionModal onSelectLanguage={handleLanguageSelection} />}
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
