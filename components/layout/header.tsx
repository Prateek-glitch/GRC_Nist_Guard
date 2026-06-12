"use client"

import { useState } from "react"
import { Menu, BellRing, FileDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useAppContext, type SectionId } from "@/context/app-context"
import { SidebarContent } from "./sidebar"
import { useToast } from "@/hooks/use-toast"

const PAGE_TITLES: Record<SectionId, string> = {
  dashboard: "Dashboard",
  upload: "Upload Audit Data",
  gaps: "Gap Analysis",
  policy: "Policy Generator",
  reports: "Reports & Export",
  settings: "Settings",
}

export function Header() {
  const { activeSection, maturityScore, setActiveSection } = useAppContext()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)

  const handleFullReport = () => {
    setActiveSection("reports")
    toast({ title: "Opening Reports", description: "Generate the full report from the Reports section." })
  }

  return (
    <TooltipProvider delayDuration={200}>
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-950/80 px-4 backdrop-blur-md md:px-6">
        <div className="flex items-center gap-3">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                className="md:hidden text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-60 border-zinc-800 bg-zinc-900 p-0">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <SidebarContent onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <h1 className="font-display text-lg font-bold text-zinc-100">{PAGE_TITLES[activeSection]}</h1>
        </div>

        <div className="flex items-center gap-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                className="text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                aria-label="Notifications"
              >
                <BellRing className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="border-zinc-700 bg-zinc-800 text-zinc-200">
              Notifications coming soon
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <span tabIndex={0}>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!maturityScore}
                  onClick={handleFullReport}
                  className="border-zinc-700 bg-zinc-800 text-zinc-100 hover:bg-zinc-700 hover:text-zinc-50 disabled:opacity-50"
                >
                  <FileDown className="mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">Full Report</span>
                  <span className="sm:hidden">Report</span>
                </Button>
              </span>
            </TooltipTrigger>
            {!maturityScore && (
              <TooltipContent className="border-zinc-700 bg-zinc-800 text-zinc-200">
                Upload audit data first to generate a report
              </TooltipContent>
            )}
          </Tooltip>
        </div>
      </header>
    </TooltipProvider>
  )
}