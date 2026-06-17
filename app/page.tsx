"use client"

import { useAppContext } from "@/context/app-context"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { Dashboard } from "@/components/sections/dashboard"
import { UploadAudit } from "@/components/sections/upload-audit"
import { GapAnalysis } from "@/components/sections/gap-analysis"
import { PolicyGenerator } from "@/components/sections/policy-generator"
import { Reports } from "@/components/sections/reports"
import { Settings } from "@/components/sections/settings"
import { History } from "@/components/sections/history"

export default function Page() {
  const { activeSection } = useAppContext()

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-950">
      <Sidebar />
      <div className="flex flex-1 flex-col h-full overflow-y-auto md:ml-60">
        <Header />
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
          {activeSection === "dashboard" && <Dashboard />}
          {activeSection === "upload" && <UploadAudit />}
          {activeSection === "history" && <History />}
          {activeSection === "gaps" && <GapAnalysis />}
          {activeSection === "policy" && <PolicyGenerator />}
          {activeSection === "reports" && <Reports />}
          {activeSection === "settings" && <Settings />}
        </main>
        <footer className="mt-12 border-t border-zinc-800 py-6 text-center">
          <p className="text-xs text-zinc-600">
            NIST CSF Maturity Assessor • MCA Major Project (MCA491P) • USN: 1RV24MC078 • RV College of Engineering,
            Bengaluru
          </p>
        </footer>
      </div>
    </div>
  )
}