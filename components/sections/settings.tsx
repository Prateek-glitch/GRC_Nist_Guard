"use client"

import { useState } from "react"
import { Building2, Bot, Database, Info, FileJson, Trash2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useAppContext } from "@/context/app-context"
import { useToast } from "@/hooks/use-toast"

const SECTORS = [
  "Healthcare",
  "Financial Services",
  "Government & Public Sector",
  "Technology",
  "Education",
  "Manufacturing",
  "Energy & Utilities",
  "Other",
]
const SIZES = ["1–50 employees", "51–200", "201–1,000", "1,000–10,000", "10,000+"]
const LANGUAGES = [
  "English",
  "Spanish",
  "French",
  "German",
  "Hindi",
  "Arabic",
  "Japanese",
  "Portuguese (Brazil)",
  "Mandarin Chinese",
  "Italian",
  "Korean",
  "Dutch",
  "Swedish",
  "Turkish",
]
const DETAILS = ["Executive Summary", "Standard", "Technical Deep-Dive"]

export function Settings() {
  const { orgProfile, setOrgProfile, aiConfig, setAiConfig, resetAll } = useAppContext()
  const ctx = useAppContext()
  const { toast } = useToast()
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingAi, setSavingAi] = useState(false)

  const saveProfile = () => {
    setSavingProfile(true)
    setTimeout(() => {
      setSavingProfile(false)
      toast({ title: "Profile saved", description: "Organization profile updated." })
    }, 1500)
  }

  const saveAi = () => {
    setSavingAi(true)
    setTimeout(() => {
      setSavingAi(false)
      toast({ title: "AI configuration saved", description: "Defaults updated." })
    }, 1500)
  }

  const exportSession = () => {
    const data = {
      auditData: ctx.auditData,
      maturityScore: ctx.maturityScore,
      gaps: ctx.gaps,
      generatedPolicies: ctx.generatedPolicies,
      exportHistory: ctx.exportHistory,
      orgProfile: ctx.orgProfile,
      aiConfig: ctx.aiConfig,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `nist-csf-session-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast({ title: "Session exported", description: "JSON file downloaded." })
  }

  return (
    <div className="animate-in fade-in duration-200 flex flex-col gap-6">
      {/* Panel 1: Organization Profile */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="mb-4 flex items-center gap-2">
          <Building2 className="h-5 w-5 text-blue-400" />
          <h3 className="font-display text-base font-bold text-zinc-100">Organization Profile</h3>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldGroup id="org-name" label="Organization Name">
            <Input
              id="org-name"
              value={orgProfile.name}
              onChange={(e) => setOrgProfile((p) => ({ ...p, name: e.target.value }))}
              placeholder="Acme Corp"
              className="border-zinc-700 bg-zinc-800 text-zinc-100"
            />
          </FieldGroup>
          <FieldGroup id="org-sector" label="Industry Sector">
            <Select value={orgProfile.sector} onValueChange={(v) => setOrgProfile((p) => ({ ...p, sector: v }))}>
              <SelectTrigger id="org-sector" className="border-zinc-700 bg-zinc-800 text-zinc-100">
                <SelectValue placeholder="Select sector" />
              </SelectTrigger>
              <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
                {SECTORS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldGroup>
          <FieldGroup id="org-size" label="Organization Size">
            <Select value={orgProfile.size} onValueChange={(v) => setOrgProfile((p) => ({ ...p, size: v }))}>
              <SelectTrigger id="org-size" className="border-zinc-700 bg-zinc-800 text-zinc-100">
                <SelectValue placeholder="Select size" />
              </SelectTrigger>
              <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
                {SIZES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldGroup>
          <FieldGroup id="org-email" label="Primary Contact Email">
            <Input
              id="org-email"
              type="email"
              value={orgProfile.email}
              onChange={(e) => setOrgProfile((p) => ({ ...p, email: e.target.value }))}
              placeholder="security@acme.com"
              className="border-zinc-700 bg-zinc-800 text-zinc-100"
            />
          </FieldGroup>
          <FieldGroup id="org-tier" label="NIST Target Tier">
            <Input
              id="org-tier"
              type="number"
              min={1}
              max={4}
              value={orgProfile.targetTier}
              onChange={(e) => setOrgProfile((p) => ({ ...p, targetTier: Number(e.target.value) }))}
              placeholder="3"
              className="border-zinc-700 bg-zinc-800 text-zinc-100"
            />
          </FieldGroup>
        </div>
        <Button
          onClick={saveProfile}
          disabled={savingProfile}
          className="mt-5 w-full bg-emerald-600 font-semibold text-zinc-950 hover:bg-emerald-500 sm:w-auto"
        >
          {savingProfile && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Organization Profile
        </Button>
      </div>

      {/* Panel 2: AI Config */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="mb-4 flex items-center gap-2">
          <Bot className="h-5 w-5 text-blue-400" />
          <h3 className="font-display text-base font-bold text-zinc-100">AI Configuration</h3>
        </div>
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-blue-800 bg-blue-950 p-3 text-sm text-blue-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            API calls to Gemini 1.5 Flash are handled server-side via Next.js API routes. Your{" "}
            <code className="rounded bg-blue-900/60 px-1 py-0.5 font-mono text-xs">GEMINI_API_KEY</code> is stored in
            .env.local and never exposed to the browser.
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldGroup id="ai-language" label="Default Output Language">
            <Select value={aiConfig.language} onValueChange={(v) => setAiConfig((p) => ({ ...p, language: v }))}>
              <SelectTrigger id="ai-language" className="border-zinc-700 bg-zinc-800 text-zinc-100">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100 max-h-[260px]">
                {LANGUAGES.map((l) => (
                  <SelectItem key={l} value={l}>
                    {l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldGroup>
          <FieldGroup id="ai-detail" label="Default Detail Level">
            <Select value={aiConfig.detailLevel} onValueChange={(v) => setAiConfig((p) => ({ ...p, detailLevel: v }))}>
              <SelectTrigger id="ai-detail" className="border-zinc-700 bg-zinc-800 text-zinc-100">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
                {DETAILS.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldGroup>
          <FieldGroup id="ai-tokens" label="Max Tokens Per Request" className="sm:col-span-2">
            <Input
              id="ai-tokens"
              type="number"
              min={500}
              max={8192}
              step={100}
              value={aiConfig.maxTokens}
              onChange={(e) => setAiConfig((p) => ({ ...p, maxTokens: Number(e.target.value) }))}
              className="border-zinc-700 bg-zinc-800 text-zinc-100"
            />
            <p className="mt-1 text-xs text-zinc-500">
              Gemini 1.5 Flash supports up to 8,192 output tokens.
            </p>
          </FieldGroup>
        </div>

        <div className="mt-5 flex items-start justify-between gap-4 rounded-lg border border-zinc-800 bg-zinc-950 p-4">
          <div className="flex-1">
            <Label className="text-sm font-medium text-zinc-200">
              Enable Bulk Policy Queue (BullMQ + Redis)
            </Label>
            <p className="mt-1 text-xs text-zinc-500 leading-relaxed">
              Queues multiple policy generation requests with delays to avoid Gemini free tier rate limits (15 RPM).
              Recommended when your assessment has 10+ gaps.
            </p>
          </div>
          <Switch
            checked={aiConfig.queueEnabled}
            onCheckedChange={(v) => setAiConfig((p) => ({ ...p, queueEnabled: v }))}
            className="data-[state=checked]:bg-emerald-500"
          />
        </div>

        {aiConfig.queueEnabled && (
          <FieldGroup id="ai-delay" label="Queue Delay Between Jobs (ms)" className="mt-4">
            <Input
              id="ai-delay"
              type="number"
              min={500}
              max={5000}
              value={aiConfig.queueDelay}
              onChange={(e) => setAiConfig((p) => ({ ...p, queueDelay: Number(e.target.value) }))}
              className="border-zinc-700 bg-zinc-800 text-zinc-100"
            />
            <p className="mt-1 text-xs text-zinc-500">1200ms recommended for free tier (15 RPM limit)</p>
          </FieldGroup>
        )}

        <Button
          onClick={saveAi}
          disabled={savingAi}
          className="mt-5 w-full bg-blue-600 font-semibold text-white hover:bg-blue-500 sm:w-auto"
        >
          {savingAi && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save AI Configuration
        </Button>
      </div>

      {/* Panel 3: Data Management */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="mb-2 flex items-center gap-2">
          <Database className="h-5 w-5 text-rose-400" />
          <h3 className="font-display text-base font-bold text-zinc-100">Data Management</h3>
        </div>
        <p className="text-sm text-zinc-400">Manage the current assessment session data.</p>

        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={exportSession}
            className="border-zinc-700 bg-zinc-800 text-zinc-100 hover:bg-zinc-700"
          >
            <FileJson className="mr-2 h-4 w-4" />
            Export Session JSON
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="border-rose-700 bg-zinc-900 text-rose-400 hover:bg-rose-950 hover:text-rose-300"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Clear Assessment Data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border-zinc-800 bg-zinc-900 text-zinc-100">
              <AlertDialogHeader>
                <AlertDialogTitle className="font-display text-zinc-100">
                  Clear All Assessment Data?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-zinc-400">
                  This will permanently remove all uploaded audit data, maturity scores, identified gaps, and generated
                  policies from this session. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="border-zinc-700 bg-zinc-800 text-zinc-100 hover:bg-zinc-700">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    resetAll()
                    toast({ title: "Assessment data cleared", description: "Session reset." })
                  }}
                  className="bg-rose-600 text-white hover:bg-rose-500"
                >
                  Clear Data
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  )
}

function FieldGroup({
  id,
  label,
  children,
  className = "",
}: {
  id: string
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <Label htmlFor={id} className="text-xs uppercase tracking-wide text-zinc-500">
        {label}
      </Label>
      {children}
    </div>
  )
}
