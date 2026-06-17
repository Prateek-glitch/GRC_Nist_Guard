"use client"

import { ShieldCheck, LayoutDashboard, Upload, ShieldAlert, Sparkles, FileDown, Settings, Sparkle, History as HistoryIcon } from "lucide-react"
import { useAppContext, type SectionId } from "@/context/app-context"
import { cn } from "@/lib/utils"

const NAV_ITEMS: { id: SectionId; label: string; icon: any; badge?: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "upload", label: "Upload Audit Data", icon: Upload },
  { id: "history", label: "Assessment History", icon: HistoryIcon },
  { id: "gaps", label: "Gap Analysis", icon: ShieldAlert },
  { id: "policy", label: "Policy Generator", icon: Sparkles, badge: "AI" },
  { id: "reports", label: "Reports & Export", icon: FileDown },
]

interface SidebarContentProps {
  onNavigate?: () => void
}

export function SidebarContent({ onNavigate }: SidebarContentProps) {
  const { activeSection, setActiveSection } = useAppContext()

  const handleClick = (id: SectionId) => {
    setActiveSection(id)
    onNavigate?.()
  }

  return (
    <div className="flex h-full flex-col bg-zinc-900">
      {/* Logo */}
      <div className="flex items-center gap-3 border-b border-zinc-800 p-6 shrink-0">
        <ShieldCheck className="h-7 w-7 text-emerald-400" strokeWidth={2.2} />
        <div>
          <div className="font-display text-lg font-bold leading-none text-zinc-100">NIST CSF</div>
          <div className="mt-1 text-xs font-medium text-emerald-400">Maturity Assessor</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const active = activeSection === item.id
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              role="button"
              tabIndex={0}
              onClick={() => handleClick(item.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  handleClick(item.id)
                }
              }}
              className={cn(
                "group mx-2 flex w-[calc(100%-1rem)] items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "-ml-px border-l-2 border-emerald-400 bg-zinc-800 text-emerald-400"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100",
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge && (
                <span className="flex items-center gap-1 rounded-full bg-blue-950 px-1.5 py-0.5 text-[10px] font-semibold text-blue-400">
                  <span className="h-1 w-1 animate-pulse rounded-full bg-blue-400" />
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}

        <div className="mx-4 my-3 border-t border-zinc-800" />

        <button
          type="button"
          role="button"
          tabIndex={0}
          onClick={() => handleClick("settings")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              handleClick("settings")
            }
          }}
          className={cn(
            "mx-2 flex w-[calc(100%-1rem)] items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
            activeSection === "settings"
              ? "-ml-px border-l-2 border-emerald-400 bg-zinc-800 text-emerald-400"
              : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100",
          )}
        >
          <Settings className="h-[18px] w-[18px] shrink-0" />
          <span>Settings</span>
        </button>
      </nav>

      {/* Footer */}
      <div className="flex items-center gap-1.5 border-t border-zinc-800 p-4 text-xs text-zinc-600 shrink-0">
        <Sparkle className="h-3 w-3 text-blue-400" />
        <span>Powered by Gemini 1.5 Flash</span>
      </div>
    </div>
  )
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden h-screen w-60 flex-col border-r border-zinc-800 bg-zinc-900 md:flex">
      <SidebarContent />
    </aside>
  )
}