"use client"

import { useEffect, useState } from "react"

import { ShieldOff, Activity, GitBranch, Sparkles, ClipboardList, AlertTriangle, TrendingUp, Radar } from "lucide-react"
import {
  RadialBarChart,
  RadialBar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar as RechartsRadar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from "recharts"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useAppContext } from "@/context/app-context"
import { FUNCTION_COLORS, type FunctionKey } from "@/lib/mock-data"
import { getProjectHistory } from "@/lib/supabase-queries"
import { cn } from "@/lib/utils"

export function Dashboard() {
  const { maturityScore, gaps, policiesCount, setActiveSection, setFilterFunction } = useAppContext()
  const [historyData, setHistoryData] = useState<any[]>([])

  useEffect(() => {
    async function loadHistory() {
      if (maturityScore && (maturityScore as any).projectName) {
        const history = await getProjectHistory((maturityScore as any).projectName)
        setHistoryData(history)
      } else if (maturityScore) {
        setHistoryData(maturityScore.history || [])
      }
    }
    loadHistory()
  }, [maturityScore])

  if (!maturityScore) {
    return (
      <div className="animate-in fade-in duration-200 flex min-h-[60vh] flex-col items-center justify-center px-4">
        <div className="w-full max-w-lg rounded-2xl border-2 border-dashed border-zinc-700 bg-zinc-900 p-12 text-center">
          <div className="mb-6 flex justify-center">
            <ShieldOff className="h-20 w-20 text-zinc-600" strokeWidth={1.5} />
          </div>
          <h2 className="font-display text-2xl font-bold text-zinc-100 text-balance">No Audit Data Loaded</h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400 text-pretty">
            Upload a NIST CSF 2.0 compliance CSV to generate your organization&apos;s maturity tier, gap analysis,
            and AI-powered remediation policies.
          </p>
          <Button
            size="lg"
            onClick={() => setActiveSection("upload")}
            className="mt-8 bg-emerald-500 font-semibold text-zinc-950 hover:bg-emerald-400"
          >
            Upload Audit Data →
          </Button>
        </div>

        <div className="mt-12 grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
          <FeatureTile icon={Activity} color="text-emerald-400" title="Maturity Tier Scoring">
            Decode your exact NIST CSF 2.0 tier automatically
          </FeatureTile>
          <FeatureTile icon={GitBranch} color="text-blue-400" title="Gap Analysis Engine">
            Pinpoint every control gap holding you back
          </FeatureTile>
          <FeatureTile icon={Sparkles} color="text-violet-400" title="AI Policy Generation">
            Gemini drafts NIST-compliant policies instantly
          </FeatureTile>
        </div>
      </div>
    )
  }

  const criticalCount = gaps.filter((g) => g.severity === "Critical").length
  const radarData = (Object.entries(maturityScore.functions) as [FunctionKey, { score: number }][]).map(
    ([fn, v]) => ({ function: fn, score: v.score }),
  )
  const gaugeData = [{ name: "Score", score: maturityScore.overall, fill: "#34d399" }]

  return (
    <div className="animate-in fade-in duration-200 space-y-6">
      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard borderColor="border-emerald-400" label="Overall Maturity Score">
          <div className="font-display text-4xl font-bold text-emerald-400">{maturityScore.overall}%</div>
          <div className="mt-1 text-sm text-zinc-400">{maturityScore.tierLabel}</div>
        </KpiCard>

        <KpiCard borderColor="border-blue-400" label="Controls Assessed" icon={ClipboardList} iconColor="text-blue-400">
          <div className="font-display text-4xl font-bold text-zinc-100">{maturityScore.controlsAssessed}</div>
          <div className="mt-1 text-sm text-zinc-400">Mapped from uploaded CSV</div>
        </KpiCard>

        <KpiCard borderColor="border-rose-500" label="Critical Gaps" icon={AlertTriangle} iconColor="text-rose-400">
          <div className="font-display text-4xl font-bold text-rose-500">{criticalCount}</div>
          <div className="mt-1 text-sm text-zinc-400">Require immediate action</div>
        </KpiCard>

        <KpiCard borderColor="border-blue-400" label="AI Policies Generated" icon={Sparkles} iconColor="text-violet-400">
          <div className="font-display text-4xl font-bold text-blue-400">{policiesCount}</div>
          <div className="mt-1 text-sm text-zinc-400">Gemini 1.5 Flash assisted</div>
        </KpiCard>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Maturity Gauge */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            <h3 className="font-display text-sm font-semibold text-zinc-300">Overall Maturity Score</h3>
          </div>
          <div className="relative h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                data={gaugeData}
                startAngle={180}
                endAngle={-180}
                innerRadius="60%"
                outerRadius="80%"
              >
                <RadialBar
                  background={{ fill: "#27272a" }}
                  dataKey="score"
                  cornerRadius={10}
                  fill="#34d399"
                />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <div className="font-display text-5xl font-bold text-emerald-400">{maturityScore.overall}</div>
              <div className="text-sm text-zinc-500">/ 100</div>
            </div>
          </div>
          <div className="mt-4 flex flex-col items-center gap-3">
            <span className="rounded-full border border-emerald-800 bg-emerald-950 px-4 py-1 text-sm font-medium text-emerald-400">
              {maturityScore.tierLabel}
            </span>
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <span>Tier {maturityScore.tier} of 4</span>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map((t) => (
                  <span
                    key={t}
                    className={cn(
                      "h-2 w-2 rounded-full",
                      t <= maturityScore.tier ? "bg-emerald-400" : "bg-zinc-700",
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Function Radar */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <div className="mb-4 flex items-center gap-2">
            <Radar className="h-4 w-4 text-blue-400" />
            <h3 className="font-display text-sm font-semibold text-zinc-300">NIST Function Breakdown</h3>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#3f3f46" gridType="polygon" />
                <PolarAngleAxis dataKey="function" tick={{ fill: "#a1a1aa", fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <RechartsRadar
                  dataKey="score"
                  stroke="#34d399"
                  fill="#34d399"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: "#27272a",
                    border: "1px solid #3f3f46",
                    borderRadius: "0.5rem",
                    fontSize: "12px",
                    color: "#e4e4e7",
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Trend line */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="mb-1 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-emerald-400" />
          <h3 className="font-display text-sm font-semibold text-zinc-300">Maturity Tier Progression Over Time</h3>
        </div>
        <p className="mb-4 text-xs text-zinc-500">Historical audit results vs. Tier 3 target</p>
        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={historyData.length > 0 ? historyData : maturityScore.history} margin={{ top: 16, right: 24, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="date" stroke="#52525b" tick={{ fill: "#a1a1aa", fontSize: 11 }} />
              <YAxis
                domain={[0, 4]}
                ticks={[0, 1, 2, 3, 4]}
                stroke="#52525b"
                tick={{ fill: "#a1a1aa", fontSize: 11 }}
                label={{ value: "Tier", angle: -90, position: "insideLeft", fill: "#a1a1aa", fontSize: 11 }}
              />
              <RechartsTooltip
                contentStyle={{
                  backgroundColor: "#27272a",
                  border: "1px solid #3f3f46",
                  borderRadius: "0.5rem",
                  color: "#34d399",
                  fontSize: 12,
                }}
                formatter={(v: number) => [`Tier: ${v}`, ""]}
              />
              <ReferenceLine
                y={3}
                stroke="#fbbf24"
                strokeDasharray="5 5"
                label={{ value: "Tier 3 Target", fill: "#fbbf24", fontSize: 11, position: "insideTopRight" }}
              />
              <Line
                type="monotone"
                dataKey="tier"
                stroke="#34d399"
                strokeWidth={2.5}
                dot={{ fill: "#34d399", r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Function table */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <h3 className="mb-4 font-display text-sm font-semibold text-zinc-300">Function Score Details</h3>
        <div className="w-full overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-400">NIST Function</TableHead>
                <TableHead className="text-zinc-400">Score</TableHead>
                <TableHead className="text-zinc-400">Status</TableHead>
                <TableHead className="text-zinc-400 min-w-[200px]">Progress</TableHead>
                <TableHead className="text-right text-zinc-400">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(Object.entries(maturityScore.functions) as [FunctionKey, { score: number; status: string }][]).map(
                ([fn, data]) => {
                  const colors = FUNCTION_COLORS[fn]
                  const statusColor =
                    data.status === "Compliant"
                      ? "bg-emerald-950 text-emerald-400 border-emerald-800"
                      : data.status === "Partial"
                        ? "bg-amber-950 text-amber-400 border-amber-800"
                        : "bg-rose-950 text-rose-400 border-rose-800"
                  const barColor =
                    data.status === "Compliant" ? "#34d399" : data.status === "Partial" ? "#fbbf24" : "#f43f5e"
                  return (
                    <TableRow key={fn} className="border-zinc-800 hover:bg-zinc-800/40">
                      <TableCell>
                        <Badge className={cn("border", colors.bg, colors.text, colors.border)}>{fn}</Badge>
                      </TableCell>
                      <TableCell className="font-mono text-sm text-zinc-100">{data.score}/100</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusColor}>{data.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Progress value={data.score} className="h-2 bg-zinc-800" indicatorColor={barColor} />
                          <span className="text-xs text-zinc-500 tabular-nums">{data.score}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-zinc-300 hover:bg-zinc-800 hover:text-emerald-400"
                          onClick={() => {
                            setFilterFunction(fn)
                            setActiveSection("gaps")
                          }}
                        >
                          View Gaps →
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                },
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}

function KpiCard({
  label,
  borderColor,
  icon: Icon,
  iconColor,
  children,
}: {
  label: string
  borderColor: string
  icon?: any
  iconColor?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("relative rounded-xl border border-zinc-800 border-l-4 bg-zinc-900 p-5", borderColor)}>
      {Icon && <Icon className={cn("absolute right-4 top-4 h-5 w-5", iconColor)} />}
      <div className="text-xs uppercase tracking-wide text-zinc-500">{label}</div>
      <div className="mt-2">{children}</div>
    </div>
  )
}

function FeatureTile({
  icon: Icon,
  color,
  title,
  children,
}: {
  icon: any
  color: string
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 text-center">
      <Icon className={cn("mx-auto h-7 w-7", color)} strokeWidth={1.8} />
      <div className="mt-3 font-display text-sm font-semibold text-zinc-200">{title}</div>
      <div className="mt-1 text-xs text-zinc-500 leading-relaxed">{children}</div>
    </div>
  )
}
