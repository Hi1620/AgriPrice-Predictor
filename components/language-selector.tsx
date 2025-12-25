"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Check, Languages } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { Language } from "@/lib/translations"
import { useLanguage } from "@/lib/language-context"

const languageOptions: { value: Language; label: string; nativeName: string }[] = [
  { value: "en", label: "English", nativeName: "English" },
  { value: "kn", label: "Kannada", nativeName: "ಕನ್ನಡ" },
  { value: "te", label: "Telugu", nativeName: "తెలుగు" },
  { value: "ta", label: "Tamil", nativeName: "தமிழ்" },
  { value: "hi", label: "Hindi", nativeName: "हिन्दी" },
]

export function LanguageSelector() {
  const { language, setLanguage } = useLanguage()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const currentLanguage = languageOptions.find((lang) => lang.value === language)

  if (!mounted) {
    return (
      <Button variant="outline" size="sm" className="gap-2 bg-transparent" disabled>
        <Languages className="h-4 w-4" />
        <span className="hidden sm:inline">English</span>
      </Button>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 bg-transparent">
          <Languages className="h-4 w-4" />
          <span className="hidden sm:inline">{currentLanguage?.nativeName || "English"}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {languageOptions.map((lang) => (
          <DropdownMenuItem
            key={lang.value}
            onClick={() => setLanguage(lang.value)}
            className="flex items-center justify-between cursor-pointer"
          >
            <div className="flex flex-col">
              <span className="font-medium">{lang.nativeName}</span>
              <span className="text-xs text-muted-foreground">{lang.label}</span>
            </div>
            {language === lang.value && <Check className="h-4 w-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
