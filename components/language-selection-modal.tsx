"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Globe } from "lucide-react"
import type { Language } from "@/lib/translations"

interface LanguageSelectionModalProps {
  onSelectLanguage: (language: Language) => void
}

export function LanguageSelectionModal({ onSelectLanguage }: LanguageSelectionModalProps) {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const hasSelectedLanguage = localStorage.getItem("agriprice-language")
    if (!hasSelectedLanguage) {
      setIsOpen(true)
    }
  }, [])

  if (!isOpen) return null

  const languages: { code: Language; name: string; native: string }[] = [
    { code: "en", name: "English", native: "English" },
    { code: "hi", name: "Hindi", native: "हिंदी" },
    { code: "kn", name: "Kannada", native: "ಕನ್ನಡ" },
    { code: "te", name: "Telugu", native: "తెలుగు" },
    { code: "ta", name: "Tamil", native: "தமிழ்" },
  ]

  const handleSelectLanguage = (language: Language) => {
    onSelectLanguage(language)
    setIsOpen(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <Card className="w-full max-w-md mx-4 p-8 shadow-2xl animate-in zoom-in-95 duration-300">
        <div className="flex flex-col items-center gap-6">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Globe className="w-8 h-8 text-primary" />
          </div>

          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-foreground">Welcome to AgriPrice</h2>
            <p className="text-muted-foreground">Please select your preferred language</p>
            <p className="text-sm text-muted-foreground">आपकी भाषा चुनें | ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ</p>
          </div>

          <div className="w-full space-y-3">
            {languages.map((lang) => (
              <Button
                key={lang.code}
                onClick={() => handleSelectLanguage(lang.code)}
                variant="outline"
                className="w-full h-14 text-lg font-medium hover:bg-primary/10 hover:border-primary transition-all"
              >
                <span className="flex items-center justify-between w-full">
                  <span>{lang.name}</span>
                  <span className="text-muted-foreground">{lang.native}</span>
                </span>
              </Button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  )
}
