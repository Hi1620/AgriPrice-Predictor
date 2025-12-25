"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Menu, Home, BarChart3, Info } from "lucide-react"
import Link from "next/link"

export function MobileNav() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] sm:w-[400px]">
        <nav className="flex flex-col gap-4">
          <div className="flex items-center space-x-2 mb-4">
            <div className="text-2xl">🌾</div>
            <h2 className="text-lg font-bold text-primary">AgriPrice Predictor</h2>
          </div>

          <Link href="/" onClick={() => setOpen(false)}>
            <Button variant="ghost" className="w-full justify-start">
              <Home className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
          </Link>

          <Link href="/results" onClick={() => setOpen(false)}>
            <Button variant="ghost" className="w-full justify-start">
              <BarChart3 className="mr-2 h-4 w-4" />
              Results
            </Button>
          </Link>

          <Button variant="ghost" className="w-full justify-start">
            <Info className="mr-2 h-4 w-4" />
            About
          </Button>
        </nav>
      </SheetContent>
    </Sheet>
  )
}
