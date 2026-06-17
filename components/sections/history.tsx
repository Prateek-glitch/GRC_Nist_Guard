"use client"

import { useEffect, useState } from "react"
import { History as HistoryIcon, Loader2, ArrowRight, ShieldAlert } from "lucide-react"
import { useAppContext } from "@/context/app-context"
import { getAssessmentsList, getAssessmentDetails, AssessmentRecord } from "@/lib/supabase-queries"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
// We need to re-import or redefine the mock data generation if we want to fully populate maturityScore.
// But we can approximate it or re-run the engine if we saved raw rows.
// For now, let's just load the gaps and update the dashboard minimally.
// Wait, to perfectly reload, we need `functions` object in maturityScore.
// Let's import the engine to re-calculate if needed, or build a dummy score.

export function History() {
  const { setActiveSection, setMaturityScore, setGaps } = useAppContext()
  const { toast } = useToast()
  
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadingId, setLoadingId] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      setIsLoading(true)
      const data = await getAssessmentsList()
      setAssessments(data)
      setIsLoading(false)
    }
    loadData()
  }, [])

  const handleLoadAssessment = async (record: AssessmentRecord) => {
    setLoadingId(record.id)
    try {
      const { assessment, gaps } = await getAssessmentDetails(record.id)
      
      // Since we only saved overall_tier, we don't have the full function breakdown.
      // We will create a reconstructed maturityScore.
      // In a real app, you might want to save the JSON of `functions` in Supabase too.
      // For now, we will construct a valid MaturityScore object with placeholder function scores.
      const tierLabel = assessment.overall_tier >= 90 ? "Tier 4 — Adaptive" :
                        assessment.overall_tier >= 70 ? "Tier 3 — Repeatable" :
                        assessment.overall_tier >= 40 ? "Tier 2 — Risk Informed" :
                        "Tier 1 — Partial"

      setMaturityScore({
        overall: assessment.overall_tier,
        tier: assessment.overall_tier >= 90 ? 4 : assessment.overall_tier >= 70 ? 3 : assessment.overall_tier >= 40 ? 2 : 1,
        tierLabel: tierLabel,
        controlsAssessed: gaps.length,
        functions: {
          Govern: { score: assessment.overall_tier, status: "Partial" },
          Identify: { score: assessment.overall_tier, status: "Partial" },
          Protect: { score: assessment.overall_tier, status: "Partial" },
          Detect: { score: assessment.overall_tier, status: "Partial" },
          Respond: { score: assessment.overall_tier, status: "Partial" },
          Recover: { score: assessment.overall_tier, status: "Partial" },
        },
        history: [], // We will populate this in the Dashboard dynamically
        assessmentId: assessment.id,
        projectName: assessment.project_name
      } as any) // Type assertion because of added assessmentId and projectName

      setGaps(gaps)
      
      toast({
        title: "Assessment Loaded",
        description: `Loaded history for ${assessment.project_name}`,
      })
      
      setActiveSection("dashboard")
      
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Error loading assessment",
        description: err.message,
      })
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="animate-in fade-in duration-200 space-y-6">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold text-zinc-100 flex items-center gap-2">
          <HistoryIcon className="h-6 w-6 text-emerald-400" />
          Assessment History
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          View past audits, track maturity progress, and reload historical data into your dashboard.
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
          </div>
        ) : assessments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <ShieldAlert className="h-12 w-12 text-zinc-600 mb-4" strokeWidth={1.5} />
            <h3 className="text-lg font-medium text-zinc-300">No historical data found</h3>
            <p className="text-sm text-zinc-500 mt-1 max-w-sm">
              Upload and process a new CSV audit to start building your assessment history.
            </p>
            <Button
              variant="outline"
              onClick={() => setActiveSection("upload")}
              className="mt-6 border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
            >
              Upload Audit Data
            </Button>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="text-zinc-400">Project / Company</TableHead>
                  <TableHead className="text-zinc-400">Date</TableHead>
                  <TableHead className="text-zinc-400">Maturity Score</TableHead>
                  <TableHead className="text-right text-zinc-400">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assessments.map((record) => (
                  <TableRow key={record.id} className="border-zinc-800 hover:bg-zinc-800/40">
                    <TableCell className="font-medium text-zinc-200">
                      {record.project_name}
                    </TableCell>
                    <TableCell className="text-zinc-400 text-sm">
                      {new Date(record.created_at).toLocaleDateString(undefined, { 
                        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'
                      })}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={cn(
                          "border",
                          record.overall_tier >= 90 ? "bg-emerald-950 text-emerald-400 border-emerald-800" :
                          record.overall_tier >= 70 ? "bg-blue-950 text-blue-400 border-blue-800" :
                          record.overall_tier >= 40 ? "bg-amber-950 text-amber-400 border-amber-800" :
                          "bg-rose-950 text-rose-400 border-rose-800"
                        )}
                      >
                        {record.overall_tier}% (Tier {record.overall_tier >= 90 ? 4 : record.overall_tier >= 70 ? 3 : record.overall_tier >= 40 ? 2 : 1})
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        disabled={loadingId === record.id}
                        onClick={() => handleLoadAssessment(record)}
                        className="bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                      >
                        {loadingId === record.id ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <ArrowRight className="mr-2 h-4 w-4" />
                        )}
                        Load Data
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  )
}
