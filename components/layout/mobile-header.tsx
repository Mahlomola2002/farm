"use client"

import { Button } from "@/components/ui/button"
import { Menu, Leaf } from "lucide-react"

interface MobileHeaderProps {
  onMenuClick: () => void
}

export function MobileHeader({ onMenuClick }: MobileHeaderProps) {
  return (
    <header className="flex md:hidden items-center justify-between h-16 px-4 bg-background/95 backdrop-blur-md border-b border-border/50 sticky top-0 z-30">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
          <Leaf className="w-5 h-5 text-white" />
        </div>
        <span className="font-space-grotesk font-bold text-lg text-foreground">AgriSentry</span>
      </div>

      <Button variant="ghost" size="sm" onClick={onMenuClick} className="p-2">
        <Menu className="w-5 h-5" />
      </Button>
    </header>
  )
}
