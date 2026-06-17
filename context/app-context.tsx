"use client"

import { createContext, useContext, useState, type ReactNode, type Dispatch, type SetStateAction } from "react"
import type { Gap, MaturityScore } from "@/lib/mock-data"

export type SectionId = "dashboard" | "upload" | "history" | "gaps" | "policy" | "reports" | "settings"

export interface GeneratedPolicy {
  controlId: string
  title: string
  function: Gap["function"]
  language: string
  type: string
  detailLevel: string
  markdown: string
  wordCount: number
  generatedAt: string
}

export interface ExportRecord {
  id: string
  type: string
  format: string
  timestamp: string
  status: "Completed" | "Failed"
}

export interface OrgProfile {
  name: string
  sector: string
  size: string
  email: string
  targetTier: number
}

export interface AIConfig {
  language: string
  detailLevel: string
  maxTokens: number
  queueEnabled: boolean
  queueDelay: number
}

interface AppContextValue {
  auditData: Record<string, string>[] | null
  setAuditData: Dispatch<SetStateAction<Record<string, string>[] | null>>
  maturityScore: MaturityScore | null
  setMaturityScore: Dispatch<SetStateAction<MaturityScore | null>>
  gaps: Gap[]
  setGaps: Dispatch<SetStateAction<Gap[]>>
  generatedPolicies: Record<string, GeneratedPolicy>
  setGeneratedPolicies: Dispatch<SetStateAction<Record<string, GeneratedPolicy>>>
  exportHistory: ExportRecord[]
  setExportHistory: Dispatch<SetStateAction<ExportRecord[]>>
  orgProfile: OrgProfile
  setOrgProfile: Dispatch<SetStateAction<OrgProfile>>
  aiConfig: AIConfig
  setAiConfig: Dispatch<SetStateAction<AIConfig>>
  activeSection: SectionId
  setActiveSection: Dispatch<SetStateAction<SectionId>>
  isGlobalLoading: boolean
  setIsGlobalLoading: Dispatch<SetStateAction<boolean>>
  policiesCount: number
  filterFunction: string
  setFilterFunction: Dispatch<SetStateAction<string>>
  resetAll: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

const DEFAULT_ORG: OrgProfile = { name: "", sector: "", size: "", email: "", targetTier: 3 }
const DEFAULT_AI: AIConfig = {
  language: "English",
  detailLevel: "Standard",
  maxTokens: 1500,
  queueEnabled: false,
  queueDelay: 1200,
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [auditData, setAuditData] = useState<Record<string, string>[] | null>(null)
  const [maturityScore, setMaturityScore] = useState<MaturityScore | null>(null)
  const [gaps, setGaps] = useState<Gap[]>([])
  const [generatedPolicies, setGeneratedPolicies] = useState<Record<string, GeneratedPolicy>>({})
  const [exportHistory, setExportHistory] = useState<ExportRecord[]>([])
  const [orgProfile, setOrgProfile] = useState<OrgProfile>(DEFAULT_ORG)
  const [aiConfig, setAiConfig] = useState<AIConfig>(DEFAULT_AI)
  const [activeSection, setActiveSection] = useState<SectionId>("dashboard")
  const [isGlobalLoading, setIsGlobalLoading] = useState(false)
  const [filterFunction, setFilterFunction] = useState("All Functions")

  const resetAll = () => {
    setAuditData(null)
    setMaturityScore(null)
    setGaps([])
    setGeneratedPolicies({})
    setExportHistory([])
    setActiveSection("dashboard")
    setFilterFunction("All Functions")
  }

  const value: AppContextValue = {
    auditData,
    setAuditData,
    maturityScore,
    setMaturityScore,
    gaps,
    setGaps,
    generatedPolicies,
    setGeneratedPolicies,
    exportHistory,
    setExportHistory,
    orgProfile,
    setOrgProfile,
    aiConfig,
    setAiConfig,
    activeSection,
    setActiveSection,
    isGlobalLoading,
    setIsGlobalLoading,
    policiesCount: Object.keys(generatedPolicies).length,
    filterFunction,
    setFilterFunction,
    resetAll,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useAppContext() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useAppContext must be used within AppProvider")
  return ctx
}
