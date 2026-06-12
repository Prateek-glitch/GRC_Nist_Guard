// "use client"

// import { useMemo, useState } from "react"
// import {
//   Search,
//   X,
//   ShieldAlert,
//   BrainCircuit,
//   Sparkles,
//   Loader2,
//   Copy,
// } from "lucide-react"
// import { Input } from "@/components/ui/input"
// import { Button } from "@/components/ui/button"
// import { Badge } from "@/components/ui/badge"
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select"
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table"
// import { useAppContext } from "@/context/app-context"
// import { useToast } from "@/hooks/use-toast"
// import {
//   FUNCTION_COLORS,
//   MOCK_AI_EXPLANATION,
//   SEVERITY_COLORS,
//   type FunctionKey,
//   type Gap,
//   type GapStatus,
//   type Severity,
// } from "@/lib/mock-data"
// import { cn } from "@/lib/utils"
// import { PolicySheet } from "./policy-generator"

// const FUNCTION_OPTIONS = ["All Functions", "Govern", "Identify", "Protect", "Detect", "Respond", "Recover"]
// const SEVERITY_OPTIONS: ("All Severities" | Severity)[] = ["All Severities", "Critical", "High", "Medium", "Low"]
// const STATUS_OPTIONS: ("All Statuses" | GapStatus)[] = ["All Statuses", "To Do", "In Progress", "Remediated"]

// export function GapAnalysis() {
//   const { gaps, setGaps, setActiveSection, filterFunction, setFilterFunction } = useAppContext()
//   const { toast } = useToast()
//   const [search, setSearch] = useState("")
//   const [filterSeverity, setFilterSeverity] = useState<string>("All Severities")
//   const [filterStatus, setFilterStatus] = useState<string>("All Statuses")
//   const [explainingId, setExplainingId] = useState<string | null>(null)
//   const [policyGap, setPolicyGap] = useState<Gap | null>(null)
//   const [expanded, setExpanded] = useState<Record<string, boolean>>({})

//   const filtered = useMemo(() => {
//     return gaps.filter((g) => {
//       const s = search.toLowerCase()
//       if (s && !g.id.toLowerCase().includes(s) && !g.title.toLowerCase().includes(s)) return false
//       if (filterFunction !== "All Functions" && g.function !== filterFunction) return false
//       if (filterSeverity !== "All Severities" && g.severity !== filterSeverity) return false
//       if (filterStatus !== "All Statuses" && g.status !== filterStatus) return false
//       return true
//     })
//   }, [gaps, search, filterFunction, filterSeverity, filterStatus])

//   const counts = useMemo(() => {
//     return {
//       critical: gaps.filter((g) => g.severity === "Critical").length,
//       high: gaps.filter((g) => g.severity === "High").length,
//       inProgress: gaps.filter((g) => g.status === "In Progress").length,
//       remediated: gaps.filter((g) => g.status === "Remediated").length,
//       toDo: gaps.filter((g) => g.status === "To Do").length,
//     }
//   }, [gaps])

//   const hasFilters =
//     search || filterFunction !== "All Functions" || filterSeverity !== "All Severities" || filterStatus !== "All Statuses"

//   if (gaps.length === 0) {
//     return (
//       <div className="animate-in fade-in duration-200 flex min-h-[60vh] flex-col items-center justify-center text-center">
//         <ShieldAlert className="h-16 w-16 text-zinc-600" strokeWidth={1.5} />
//         <h2 className="mt-6 font-display text-2xl font-bold text-zinc-100">No Gaps Identified Yet</h2>
//         <p className="mt-2 max-w-md text-sm text-zinc-400">
//           Complete an audit upload to run gap analysis.
//         </p>
//         <Button
//           onClick={() => setActiveSection("upload")}
//           className="mt-6 bg-emerald-500 font-semibold text-zinc-950 hover:bg-emerald-400"
//         >
//           Upload Audit Data
//         </Button>
//       </div>
//     )
//   }

//   const explainGap = (gap: Gap) => {
//     setExplainingId(gap.id)
//     const fail = Math.random() < 0.1
//     if (fail) {
//       setTimeout(() => {
//         toast({
//           variant: "destructive",
//           title: "Gemini API rate limit reached",
//           description: "Retrying automatically in 10s...",
//         })
//       }, 1000)
//       setTimeout(() => {
//         setGaps((prev) =>
//           prev.map((g) => (g.id === gap.id ? { ...g, aiExplanation: MOCK_AI_EXPLANATION } : g)),
//         )
//         toast({ title: "AI explanation generated", description: `Explanation ready for ${gap.id}` })
//         setExplainingId(null)
//       }, 11500)
//     } else {
//       setTimeout(() => {
//         setGaps((prev) =>
//           prev.map((g) => (g.id === gap.id ? { ...g, aiExplanation: MOCK_AI_EXPLANATION } : g)),
//         )
//         toast({ title: "AI explanation generated", description: `Explanation ready for ${gap.id}` })
//         setExplainingId(null)
//       }, 1800)
//     }
//   }

//   const updateStatus = (id: string, status: GapStatus) => {
//     setGaps((prev) => prev.map((g) => (g.id === id ? { ...g, status } : g)))
//     toast({ title: "Status updated", description: `${id} → ${status}` })
//   }

//   const copyId = (id: string) => {
//     navigator.clipboard?.writeText(id)
//     toast({ title: "Copied", description: `${id} copied to clipboard.` })
//   }

//   return (
//     <div className="animate-in fade-in duration-200 space-y-4">
//       {/* Filters */}
//       <div className="flex flex-wrap items-center gap-3">
//         <div className="relative w-full sm:w-64">
//           <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
//           <Input
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             placeholder="Search by Control ID or title..."
//             className="border-zinc-700 bg-zinc-800 pl-9 text-zinc-100 placeholder:text-zinc-500"
//           />
//         </div>
//         <Select value={filterFunction} onValueChange={setFilterFunction}>
//           <SelectTrigger className="w-[170px] border-zinc-700 bg-zinc-800 text-zinc-100">
//             <SelectValue />
//           </SelectTrigger>
//           <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
//             {FUNCTION_OPTIONS.map((f) => (
//               <SelectItem key={f} value={f}>
//                 {f}
//               </SelectItem>
//             ))}
//           </SelectContent>
//         </Select>
//         <Select value={filterSeverity} onValueChange={setFilterSeverity}>
//           <SelectTrigger className="w-[170px] border-zinc-700 bg-zinc-800 text-zinc-100">
//             <SelectValue />
//           </SelectTrigger>
//           <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
//             {SEVERITY_OPTIONS.map((f) => (
//               <SelectItem key={f} value={f}>
//                 {f}
//               </SelectItem>
//             ))}
//           </SelectContent>
//         </Select>
//         <Select value={filterStatus} onValueChange={setFilterStatus}>
//           <SelectTrigger className="w-[170px] border-zinc-700 bg-zinc-800 text-zinc-100">
//             <SelectValue />
//           </SelectTrigger>
//           <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
//             {STATUS_OPTIONS.map((f) => (
//               <SelectItem key={f} value={f}>
//                 {f}
//               </SelectItem>
//             ))}
//           </SelectContent>
//         </Select>
//         {hasFilters && (
//           <Button
//             variant="ghost"
//             size="sm"
//             onClick={() => {
//               setSearch("")
//               setFilterFunction("All Functions")
//               setFilterSeverity("All Severities")
//               setFilterStatus("All Statuses")
//             }}
//             className="text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
//           >
//             <X className="mr-1 h-4 w-4" />
//             Clear Filters
//           </Button>
//         )}
//       </div>

//       {/* Summary chips */}
//       <div className="flex flex-wrap gap-3">
//         <Chip color="text-rose-500">
//           <span className="font-semibold text-rose-500">{counts.critical}</span> Critical
//         </Chip>
//         <Chip color="text-amber-400">
//           <span className="font-semibold text-amber-400">{counts.high}</span> High
//         </Chip>
//         <Chip color="text-amber-400">
//           <span className="font-semibold text-amber-400">{counts.inProgress}</span> In Progress
//         </Chip>
//         <Chip color="text-emerald-400">
//           <span className="font-semibold text-emerald-400">{counts.remediated}</span> Remediated
//         </Chip>
//       </div>

//       {/* Table */}
//       <div className="rounded-xl border border-zinc-800 bg-zinc-900">
//         <div className="w-full overflow-x-auto">
//           <Table>
//             <TableHeader>
//               <TableRow className="border-zinc-800 bg-zinc-900 hover:bg-zinc-900">
//                 <TableHead className="w-28 text-zinc-400">Control ID</TableHead>
//                 <TableHead className="w-28 text-zinc-400">Function</TableHead>
//                 <TableHead className="text-zinc-400 min-w-[280px]">Gap</TableHead>
//                 <TableHead className="w-24 text-zinc-400">Severity</TableHead>
//                 <TableHead className="w-64 text-zinc-400">AI Explanation</TableHead>
//                 <TableHead className="w-36 text-zinc-400">Status</TableHead>
//                 <TableHead className="w-56 text-right text-zinc-400">Actions</TableHead>
//               </TableRow>
//             </TableHeader>
//             <TableBody>
//               {filtered.map((gap) => {
//                 const fnColors = FUNCTION_COLORS[gap.function as FunctionKey]
//                 const sevColors = SEVERITY_COLORS[gap.severity]
//                 return (
//                   <TableRow key={gap.id} className="border-zinc-800 hover:bg-zinc-800/40">
//                     <TableCell>
//                       <button
//                         type="button"
//                         onClick={() => copyId(gap.id)}
//                         className="font-mono text-sm font-medium text-emerald-400 hover:underline"
//                       >
//                         {gap.id}
//                       </button>
//                     </TableCell>
//                     <TableCell>
//                       <Badge className={cn("border", fnColors.bg, fnColors.text, fnColors.border)}>
//                         {gap.function}
//                       </Badge>
//                     </TableCell>
//                     <TableCell>
//                       <div className="text-sm font-medium text-zinc-100">{gap.title}</div>
//                       <div className="mt-0.5 line-clamp-2 text-xs text-zinc-500">{gap.description}</div>
//                     </TableCell>
//                     <TableCell>
//                       <Badge variant="outline" className={cn(sevColors.bg, sevColors.text, sevColors.border)}>
//                         {gap.severity}
//                       </Badge>
//                     </TableCell>
//                     <TableCell>
//                       {explainingId === gap.id && !gap.aiExplanation ? (
//                         <div className="space-y-1.5">
//                           <div className="h-3 w-full animate-pulse rounded bg-zinc-700" />
//                           <div className="h-3 w-4/5 animate-pulse rounded bg-zinc-700" />
//                         </div>
//                       ) : gap.aiExplanation ? (
//                         <div>
//                           <p
//                             className={cn(
//                               "text-xs text-zinc-300",
//                               !expanded[gap.id] && "line-clamp-3",
//                             )}
//                           >
//                             {gap.aiExplanation}
//                           </p>
//                           <button
//                             type="button"
//                             onClick={() => setExpanded((p) => ({ ...p, [gap.id]: !p[gap.id] }))}
//                             className="mt-1 text-xs text-blue-400 hover:underline"
//                           >
//                             {expanded[gap.id] ? "Show less" : "Read more"}
//                           </button>
//                         </div>
//                       ) : (
//                         <span className="text-xs italic text-zinc-600">Not generated yet</span>
//                       )}
//                     </TableCell>
//                     <TableCell>
//                       <Select value={gap.status} onValueChange={(v) => updateStatus(gap.id, v as GapStatus)}>
//                         <SelectTrigger
//                           className={cn(
//                             "h-8 w-full border text-xs",
//                             gap.status === "To Do" && "border-zinc-700 bg-zinc-800 text-zinc-300",
//                             gap.status === "In Progress" && "border-amber-800 bg-amber-950 text-amber-400",
//                             gap.status === "Remediated" && "border-emerald-800 bg-emerald-950 text-emerald-400",
//                           )}
//                         >
//                           <SelectValue />
//                         </SelectTrigger>
//                         <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
//                           <SelectItem value="To Do">To Do</SelectItem>
//                           <SelectItem value="In Progress">In Progress</SelectItem>
//                           <SelectItem value="Remediated">Remediated</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </TableCell>
//                     <TableCell className="text-right">
//                       <div className="flex justify-end gap-2">
//                         <Button
//                           size="sm"
//                           variant="secondary"
//                           disabled={explainingId === gap.id}
//                           onClick={() => explainGap(gap)}
//                           className="h-8 bg-zinc-700 text-xs text-zinc-100 hover:bg-zinc-600"
//                         >
//                           {explainingId === gap.id ? (
//                             <Loader2 className="mr-1 h-3 w-3 animate-spin" />
//                           ) : (
//                             <BrainCircuit className="mr-1 h-3 w-3" />
//                           )}
//                           Explain
//                         </Button>
//                         <Button
//                           size="sm"
//                           onClick={() => setPolicyGap(gap)}
//                           className="h-8 bg-blue-700 text-xs text-white hover:bg-blue-600"
//                         >
//                           <Sparkles className="mr-1 h-3 w-3" />
//                           Policy
//                         </Button>
//                       </div>
//                     </TableCell>
//                   </TableRow>
//                 )
//               })}
//               {filtered.length === 0 && (
//                 <TableRow className="border-zinc-800 hover:bg-transparent">
//                   <TableCell colSpan={7} className="py-12 text-center text-sm text-zinc-500">
//                     No gaps match the current filters.
//                   </TableCell>
//                 </TableRow>
//               )}
//             </TableBody>
//           </Table>
//         </div>
//         <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800 px-4 py-3 text-xs text-zinc-500">
//           <span>
//             {filtered.length} of {gaps.length} gaps shown
//           </span>
//           <span>
//             {counts.toDo} To Do · {counts.inProgress} In Progress · {counts.remediated} Remediated
//           </span>
//         </div>
//       </div>

//       <PolicySheet open={!!policyGap} onOpenChange={(o) => !o && setPolicyGap(null)} gap={policyGap} />
//     </div>
//   )
// }

// function Chip({ children }: { children: React.ReactNode; color?: string }) {
//   return (
//     <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-300">
//       {children}
//     </span>
//   )
// }


// version 2


"use client"

import { useMemo, useState } from "react"
import {
  Search,
  X,
  ShieldAlert,
  BrainCircuit,
  Sparkles,
  Loader2,
  Copy,
  Eye,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useAppContext } from "@/context/app-context"
import { useToast } from "@/hooks/use-toast"
import {
  FUNCTION_COLORS,
  SEVERITY_COLORS,
  type FunctionKey,
  type Gap,
  type GapStatus,
  type Severity,
} from "@/lib/mock-data"
import { cn } from "@/lib/utils"
import { PolicySheet } from "./policy-generator"

const FUNCTION_OPTIONS = ["All Functions", "Govern", "Identify", "Protect", "Detect", "Respond", "Recover"]
const SEVERITY_OPTIONS: ("All Severities" | Severity)[] = ["All Severities", "Critical", "High", "Medium", "Low"]
const STATUS_OPTIONS: ("All Statuses" | GapStatus)[] = ["All Statuses", "To Do", "In Progress", "Remediated"]

export function GapAnalysis() {
  const { gaps, setGaps, setActiveSection, filterFunction, setFilterFunction } = useAppContext()
  const { toast } = useToast()
  const [search, setSearch] = useState("")
  const [filterSeverity, setFilterSeverity] = useState<string>("All Severities")
  const [filterStatus, setFilterStatus] = useState<string>("All Statuses")
  const [explainingId, setExplainingId] = useState<string | null>(null)
  const [policyGap, setPolicyGap] = useState<Gap | null>(null)
  const [insightsGap, setInsightsGap] = useState<Gap | null>(null) // State for the Insights Modal
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  const filtered = useMemo(() => {
    return gaps.filter((g) => {
      const s = search.toLowerCase()
      if (s && !g.id.toLowerCase().includes(s) && !g.title.toLowerCase().includes(s)) return false
      if (filterFunction !== "All Functions" && g.function !== filterFunction) return false
      if (filterSeverity !== "All Severities" && g.severity !== filterSeverity) return false
      if (filterStatus !== "All Statuses" && g.status !== filterStatus) return false
      return true
    })
  }, [gaps, search, filterFunction, filterSeverity, filterStatus])

  const counts = useMemo(() => {
    return {
      critical: gaps.filter((g) => g.severity === "Critical").length,
      high: gaps.filter((g) => g.severity === "High").length,
      inProgress: gaps.filter((g) => g.status === "In Progress").length,
      remediated: gaps.filter((g) => g.status === "Remediated").length,
      toDo: gaps.filter((g) => g.status === "To Do").length,
    }
  }, [gaps])

  const hasFilters =
    search || filterFunction !== "All Functions" || filterSeverity !== "All Severities" || filterStatus !== "All Statuses"

  if (gaps.length === 0) {
    return (
      <div className="animate-in fade-in duration-200 flex min-h-[60vh] flex-col items-center justify-center text-center">
        <ShieldAlert className="h-16 w-16 text-zinc-600" strokeWidth={1.5} />
        <h2 className="mt-6 font-display text-2xl font-bold text-zinc-100">No Gaps Identified Yet</h2>
        <p className="mt-2 max-w-md text-sm text-zinc-400">
          Complete an audit upload to run gap analysis.
        </p>
        <Button
          onClick={() => setActiveSection("upload")}
          className="mt-6 bg-emerald-500 font-semibold text-zinc-950 hover:bg-emerald-400"
        >
          Upload Audit Data
        </Button>
      </div>
    )
  }

  // REAL API CALL TO GEMINI ROUTE
  const explainGap = async (gap: Gap) => {
    setExplainingId(gap.id)
    
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptType: 'explain',
          gapId: gap.id,
          gapTitle: gap.title,
          gapDescription: gap.description,
          function: gap.function
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to connect to AI server')
      }

      const data = await response.json()

      setGaps((prev) =>
        prev.map((g) => (g.id === gap.id ? { ...g, aiExplanation: data.text } : g))
      )
      
      // Update the insights gap state if it's currently open so the explanation shows up immediately
      setInsightsGap((prev) => (prev?.id === gap.id ? { ...prev, aiExplanation: data.text } : prev))
      
      toast({ title: "AI explanation generated", description: `Explanation ready for ${gap.id}` })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "Could not connect to the Gemini API. Please check your backend.",
      })
    } finally {
      setExplainingId(null)
    }
  }

  const updateStatus = (id: string, status: GapStatus) => {
    setGaps((prev) => prev.map((g) => (g.id === id ? { ...g, status } : g)))
    toast({ title: "Status updated", description: `${id} → ${status}` })
  }

  const copyId = (id: string) => {
    navigator.clipboard?.writeText(id)
    toast({ title: "Copied", description: `${id} copied to clipboard.` })
  }

  return (
    <div className="animate-in fade-in duration-200 space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Control ID or title..."
            className="border-zinc-700 bg-zinc-800 pl-9 text-zinc-100 placeholder:text-zinc-500"
          />
        </div>
        <Select value={filterFunction} onValueChange={setFilterFunction}>
          <SelectTrigger className="w-[170px] border-zinc-700 bg-zinc-800 text-zinc-100">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
            {FUNCTION_OPTIONS.map((f) => (
              <SelectItem key={f} value={f}>
                {f}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterSeverity} onValueChange={setFilterSeverity}>
          <SelectTrigger className="w-[170px] border-zinc-700 bg-zinc-800 text-zinc-100">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
            {SEVERITY_OPTIONS.map((f) => (
              <SelectItem key={f} value={f}>
                {f}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[170px] border-zinc-700 bg-zinc-800 text-zinc-100">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
            {STATUS_OPTIONS.map((f) => (
              <SelectItem key={f} value={f}>
                {f}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("")
              setFilterFunction("All Functions")
              setFilterSeverity("All Severities")
              setFilterStatus("All Statuses")
            }}
            className="text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="mr-1 h-4 w-4" />
            Clear Filters
          </Button>
        )}
      </div>

      {/* Summary chips */}
      <div className="flex flex-wrap gap-3">
        <Chip color="text-rose-500">
          <span className="font-semibold text-rose-500">{counts.critical}</span> Critical
        </Chip>
        <Chip color="text-amber-400">
          <span className="font-semibold text-amber-400">{counts.high}</span> High
        </Chip>
        <Chip color="text-amber-400">
          <span className="font-semibold text-amber-400">{counts.inProgress}</span> In Progress
        </Chip>
        <Chip color="text-emerald-400">
          <span className="font-semibold text-emerald-400">{counts.remediated}</span> Remediated
        </Chip>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900">
        <div className="w-full overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 bg-zinc-900 hover:bg-zinc-900">
                <TableHead className="w-28 text-zinc-400">Control ID</TableHead>
                <TableHead className="w-28 text-zinc-400">Function</TableHead>
                <TableHead className="text-zinc-400 min-w-[280px]">Gap</TableHead>
                <TableHead className="w-24 text-zinc-400">Severity</TableHead>
                <TableHead className="w-36 text-zinc-400">Status</TableHead>
                <TableHead className="min-w-[260px] text-right text-zinc-400">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((gap) => {
                const fnColors = FUNCTION_COLORS[gap.function as FunctionKey]
                const sevColors = SEVERITY_COLORS[gap.severity]
                return (
                  <TableRow key={gap.id} className="border-zinc-800 hover:bg-zinc-800/40">
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => copyId(gap.id)}
                        className="font-mono text-sm font-medium text-emerald-400 hover:underline"
                      >
                        {gap.id}
                      </button>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn("border", fnColors.bg, fnColors.text, fnColors.border)}>
                        {gap.function}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium text-zinc-100">{gap.title}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn(sevColors.bg, sevColors.text, sevColors.border)}>
                        {gap.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Select value={gap.status} onValueChange={(v) => updateStatus(gap.id, v as GapStatus)}>
                        <SelectTrigger
                          className={cn(
                            "h-8 w-full border text-xs",
                            gap.status === "To Do" && "border-zinc-700 bg-zinc-800 text-zinc-300",
                            gap.status === "In Progress" && "border-amber-800 bg-amber-950 text-amber-400",
                            gap.status === "Remediated" && "border-emerald-800 bg-emerald-950 text-emerald-400",
                          )}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
                          <SelectItem value="To Do">To Do</SelectItem>
                          <SelectItem value="In Progress">In Progress</SelectItem>
                          <SelectItem value="Remediated">Remediated</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setInsightsGap(gap)}
                          className="h-8 border-zinc-700 bg-zinc-900 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
                        >
                          <Eye className="mr-1.5 h-3 w-3" />
                          Insights
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={explainingId === gap.id}
                          onClick={() => explainGap(gap)}
                          className="h-8 bg-zinc-700 text-xs text-zinc-100 hover:bg-zinc-600"
                        >
                          {explainingId === gap.id ? (
                            <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
                          ) : (
                            <BrainCircuit className="mr-1.5 h-3 w-3" />
                          )}
                          Explain
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => setPolicyGap(gap)}
                          className="h-8 bg-blue-700 text-xs text-white hover:bg-blue-600"
                        >
                          <Sparkles className="mr-1.5 h-3 w-3" />
                          Policy
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filtered.length === 0 && (
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableCell colSpan={6} className="py-12 text-center text-sm text-zinc-500">
                    No gaps match the current filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800 px-4 py-3 text-xs text-zinc-500">
          <span>
            {filtered.length} of {gaps.length} gaps shown
          </span>
          <span>
            {counts.toDo} To Do · {counts.inProgress} In Progress · {counts.remediated} Remediated
          </span>
        </div>
      </div>

      {/* Eye-Pleasing Insights Modal */}
      <Dialog open={!!insightsGap} onOpenChange={(open) => !open && setInsightsGap(null)}>
        <DialogContent className="max-w-[85vw] w-[85vw] max-h-[90vh] h-[90vh] flex flex-col border-zinc-800 bg-zinc-950 p-6 sm:p-8 shadow-2xl">
          <DialogHeader className="border-b border-zinc-800 pb-5 shrink-0">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-2">
                <DialogTitle className="flex items-center gap-2 font-display text-2xl font-bold text-zinc-100">
                  <span className="font-mono text-emerald-400 mr-2">{insightsGap?.id}</span>
                  {insightsGap?.title}
                </DialogTitle>
                <DialogDescription className="text-zinc-400 text-base max-w-4xl">
                  A detailed breakdown of the control failure, raw audit evidence, and AI remediation strategies.
                </DialogDescription>
              </div>
              <div className="flex shrink-0 gap-2">
                {insightsGap && (
                  <>
                    <Badge className={cn("border px-3 py-1 text-sm shadow-sm", FUNCTION_COLORS[insightsGap.function as FunctionKey]?.bg, FUNCTION_COLORS[insightsGap.function as FunctionKey]?.text)}>
                      {insightsGap.function}
                    </Badge>
                    <Badge variant="outline" className={cn("px-3 py-1 text-sm shadow-sm", SEVERITY_COLORS[insightsGap.severity]?.bg, SEVERITY_COLORS[insightsGap.severity]?.text)}>
                      {insightsGap.severity} Severity
                    </Badge>
                  </>
                )}
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto py-6 pr-2 space-y-8">
            {/* Raw Audit Evidence Terminal Box */}
            {insightsGap && (
              <div className="space-y-3">
                <h4 className="text-sm uppercase tracking-wider text-zinc-500 font-semibold flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-500" />
                  Raw Audit Evidence
                </h4>
                <div className="rounded-xl border border-zinc-800 bg-[#0c0c0e] p-4 shadow-inner max-h-[300px] overflow-y-auto">
                  {insightsGap.description.split('|').map((log, index) => {
                    const trimmedLog = log.trim();
                    if (!trimmedLog) return null;
                    return (
                      <div key={index} className="flex items-start gap-3 py-1.5 border-b border-zinc-800/40 last:border-0 hover:bg-zinc-900/50 rounded px-2 transition-colors font-mono text-xs">
                        <span className="text-emerald-500/50 mt-0.5 shrink-0 font-bold">{"❯"}</span>
                        <span className="leading-relaxed text-zinc-400 break-words">{trimmedLog}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* AI Explanation Section */}
            <div className="space-y-3">
               <h4 className="text-sm uppercase tracking-wider text-zinc-500 font-semibold flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4 text-blue-400" />
                  Executive Explanation
                </h4>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 min-h-[150px]">
                {explainingId === insightsGap?.id && !insightsGap?.aiExplanation ? (
                  <div className="space-y-3">
                    <div className="h-4 w-full animate-pulse rounded bg-zinc-800" />
                    <div className="h-4 w-11/12 animate-pulse rounded bg-zinc-800" />
                    <div className="h-4 w-4/5 animate-pulse rounded bg-zinc-800" />
                    <div className="h-4 w-full animate-pulse rounded bg-zinc-800" />
                  </div>
                ) : insightsGap?.aiExplanation ? (
                  <div className="prose prose-invert max-w-none text-zinc-300 leading-relaxed text-sm">
                    {insightsGap.aiExplanation.split('\n').map((paragraph, idx) => (
                      <p key={idx} className="mb-4 last:mb-0">{paragraph}</p>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Sparkles className="h-10 w-10 text-zinc-700 mb-3" />
                    <p className="text-sm text-zinc-400">No AI insights generated yet.</p>
                    <p className="text-xs text-zinc-500 mt-1">Click "Explain with AI" below to translate the raw logs into a business risk summary.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap justify-end gap-3 border-t border-zinc-800 pt-5 mt-auto shrink-0">
            <Button 
              onClick={() => setInsightsGap(null)} 
              variant="outline" 
              className="border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
            >
              Close Window
            </Button>
            <Button
              disabled={explainingId === insightsGap?.id || !insightsGap}
              onClick={() => insightsGap && explainGap(insightsGap)}
              className="bg-zinc-700 text-zinc-100 hover:bg-zinc-600"
            >
              {explainingId === insightsGap?.id ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <BrainCircuit className="mr-2 h-4 w-4" />
              )}
              Explain with AI
            </Button>
            <Button
              onClick={() => {
                if (insightsGap) {
                  setPolicyGap(insightsGap);
                  setInsightsGap(null); // Closes the insight modal before opening the policy sheet
                }
              }}
              className="bg-blue-600 text-white hover:bg-blue-500"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Draft Remediation Policy
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <PolicySheet open={!!policyGap} onOpenChange={(o) => !o && setPolicyGap(null)} gap={policyGap} />
    </div>
  )
}

function Chip({ children }: { children: React.ReactNode; color?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-300">
      {children}
    </span>
  )
}