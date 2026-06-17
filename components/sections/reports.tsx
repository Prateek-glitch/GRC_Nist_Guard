"use client"

import { useState } from "react"
import {
  FileBarChart,
  ShieldAlert,
  Sparkles,
  Clock,
  FileX,
  AlertTriangle,
  Loader2,
  Download,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useAppContext, type ExportRecord } from "@/context/app-context"
import { useToast } from "@/hooks/use-toast"
import { exportElementToPDF } from "@/lib/export-utils"
import { ExecutiveSummaryTemplate } from "@/components/pdf-templates"
import { cn } from "@/lib/utils"

export function Reports() {
  const { maturityScore, gaps, policiesCount, exportHistory, setExportHistory, setActiveSection } = useAppContext()
  const { toast } = useToast()
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const runExport = async (id: string, type: string, format: string) => {
    setLoadingId(id)
    toast({ title: "Compiling report...", description: `${type} export in progress.` })
    
    try {
      if (id === "full") {
        await exportElementToPDF("executive-summary-pdf", "NIST_Executive_Summary");
      } else {
        // Fallback mock delay for gaps/bundle if not fully implemented yet
        await new Promise(r => setTimeout(r, 2000));
      }

      const rec: ExportRecord = {
        id: `${id}-${Date.now()}`,
        type,
        format,
        timestamp: new Date().toLocaleString(),
        status: "Completed",
      }
      setExportHistory((p) => [rec, ...p])
      toast({ title: `${type} downloaded`, description: `${format} export complete.` })
    } catch (err: any) {
      toast({ variant: "destructive", title: "Export failed", description: err.message })
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="animate-in fade-in duration-200 space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-zinc-100">Reports & Export</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Generate and download your complete NIST CSF maturity assessment and compliance documentation.
        </p>
      </div>

      {maturityScore && <ExecutiveSummaryTemplate score={maturityScore as any} gaps={gaps} />}

      {!maturityScore && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-700 bg-amber-950 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div className="flex-1 text-sm text-amber-200">
            No assessment data loaded. Upload an audit CSV first to generate reports.
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setActiveSection("upload")}
            className="border-amber-700 bg-amber-900 text-amber-100 hover:bg-amber-800"
          >
            Upload Now →
          </Button>
        </div>
      )}

      <TooltipProvider delayDuration={200}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Card 1 */}
          <ExportCard
            icon={<FileBarChart className="h-10 w-10 text-blue-400" strokeWidth={1.6} />}
            title="Full Maturity Assessment"
            description="Complete report including maturity tier, NIST function breakdown, historical trend, and gap summary. Suitable for executive review and board presentations."
            badges={["PDF", "DOCX"]}
            badgeColor="border-blue-800 text-blue-400 bg-blue-950"
          >
            <Button
              disabled={!maturityScore || loadingId === "full"}
              onClick={() => runExport("full", "Full Maturity Assessment", "PDF")}
              className="mt-4 w-full bg-blue-600 font-semibold text-white hover:bg-blue-500"
            >
              {loadingId === "full" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              Generate & Download
            </Button>
          </ExportCard>

          {/* Card 2 */}
          <ExportCard
            icon={<ShieldAlert className="h-10 w-10 text-rose-400" strokeWidth={1.6} />}
            title="Gap Analysis Register"
            description="Detailed register of all identified security gaps, NIST control mappings, severity ratings, and remediation status. Ideal for IT security teams and compliance officers."
            badges={["PDF", "XLSX"]}
            badgeColor="border-rose-800 text-rose-400 bg-rose-950"
          >
            <Button
              disabled={gaps.length === 0 || loadingId === "gaps"}
              onClick={() => runExport("gaps", "Gap Analysis Register", "XLSX")}
              variant="outline"
              className="mt-4 w-full border-rose-700 bg-zinc-900 text-rose-400 hover:bg-rose-950 hover:text-rose-300"
            >
              {loadingId === "gaps" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              Export Register
            </Button>
          </ExportCard>

          {/* Card 3 */}
          <ExportCard
            icon={<Sparkles className="h-10 w-10 text-emerald-400" strokeWidth={1.6} />}
            title="AI Policy Bundle"
            description="All generated security policies bundled into a single ZIP archive. Each policy is a separate, formatted DOCX document ready for organizational adoption."
            badges={["ZIP"]}
            badgeColor="border-emerald-800 text-emerald-400 bg-emerald-950"
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <span tabIndex={0} className="block">
                  <Button
                    disabled={policiesCount === 0 || loadingId === "bundle"}
                    onClick={() => runExport("bundle", "AI Policy Bundle", "ZIP")}
                    className="mt-4 w-full bg-emerald-600 font-semibold text-zinc-950 hover:bg-emerald-500 disabled:opacity-50"
                  >
                    {loadingId === "bundle" ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="mr-2 h-4 w-4" />
                    )}
                    Download Bundle
                  </Button>
                </span>
              </TooltipTrigger>
              {policiesCount === 0 && (
                <TooltipContent className="border-zinc-700 bg-zinc-800 text-zinc-200">
                  Generate at least one policy first.
                </TooltipContent>
              )}
            </Tooltip>
          </ExportCard>
        </div>
      </TooltipProvider>

      {/* Export history */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="mb-4 flex items-center gap-2">
          <Clock className="h-4 w-4 text-zinc-400" />
          <h3 className="font-display text-sm font-semibold text-zinc-300">Export History</h3>
        </div>
        <div className="w-full overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-400">Export Type</TableHead>
                <TableHead className="text-zinc-400">Format</TableHead>
                <TableHead className="text-zinc-400">Timestamp</TableHead>
                <TableHead className="text-zinc-400">Status</TableHead>
                <TableHead className="text-right text-zinc-400">Re-Download</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {exportHistory.length === 0 ? (
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableCell colSpan={5} className="py-12 text-center">
                    <FileX className="mx-auto h-8 w-8 text-zinc-700" strokeWidth={1.5} />
                    <p className="mt-2 text-sm text-zinc-500">No exports generated yet</p>
                  </TableCell>
                </TableRow>
              ) : (
                exportHistory.map((rec) => (
                  <TableRow key={rec.id} className="border-zinc-800 hover:bg-zinc-800/40">
                    <TableCell className="text-sm text-zinc-200">{rec.type}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-zinc-700 bg-zinc-800 text-zinc-300">
                        {rec.format}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-zinc-400">{rec.timestamp}</TableCell>
                    <TableCell>
                      <Badge
                        className={cn(
                          "border",
                          rec.status === "Completed"
                            ? "bg-emerald-950 text-emerald-400 border-emerald-800"
                            : "bg-rose-950 text-rose-400 border-rose-800",
                        )}
                      >
                        {rec.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => toast({ title: "Re-downloading...", description: rec.type })}
                        className="text-zinc-300 hover:bg-zinc-800 hover:text-emerald-400"
                      >
                        <Download className="mr-1 h-3 w-3" />
                        Download
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}

function ExportCard({
  icon,
  title,
  description,
  badges,
  badgeColor,
  children,
}: {
  icon: React.ReactNode
  title: string
  description: string
  badges: string[]
  badgeColor: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="mb-4">{icon}</div>
      <h3 className="font-display text-base font-bold text-zinc-100">{title}</h3>
      <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{description}</p>
      <div className="mt-3 flex gap-2">
        {badges.map((b) => (
          <Badge key={b} variant="outline" className={cn("border", badgeColor)}>
            {b}
          </Badge>
        ))}
      </div>
      <div className="mt-auto">{children}</div>
    </div>
  )
}
