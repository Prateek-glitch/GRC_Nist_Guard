// "use client"

// import { useEffect, useState } from "react"
// import ReactMarkdown from "react-markdown"
// import remarkGfm from "remark-gfm"
// import {
//   Sparkles,
//   FileText,
//   FileDown,
//   Copy,
//   Loader2,
//   Trash2,
// } from "lucide-react"
// import {
//   Sheet,
//   SheetContent,
//   SheetHeader,
//   SheetTitle,
// } from "@/components/ui/sheet"
// import { Button } from "@/components/ui/button"
// import { Badge } from "@/components/ui/badge"
// import { Checkbox } from "@/components/ui/checkbox"
// import { Label } from "@/components/ui/label"
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select"
// import {
//   Tooltip,
//   TooltipContent,
//   TooltipProvider,
//   TooltipTrigger,
// } from "@/components/ui/tooltip"
// import { useAppContext, type GeneratedPolicy } from "@/context/app-context"
// import { useToast } from "@/hooks/use-toast"
// import { FUNCTION_COLORS, MOCK_POLICY_MARKDOWN, type Gap } from "@/lib/mock-data"
// import { cn } from "@/lib/utils"

// const LANGUAGES = [
//   "English",
//   "Spanish",
//   "French",
//   "German",
//   "Hindi",
//   "Arabic",
//   "Japanese",
//   "Portuguese (Brazil)",
//   "Mandarin Chinese",
//   "Italian",
//   "Korean",
//   "Dutch",
//   "Swedish",
//   "Turkish",
// ]

// const POLICY_TYPES = [
//   "Security Policy",
//   "Procedure Document",
//   "Risk Assessment Report",
//   "Incident Response Plan",
//   "Access Control Policy",
//   "Data Protection Policy",
//   "Business Continuity Plan",
// ]

// const DETAIL_LEVELS = ["Executive Summary", "Standard", "Technical Deep-Dive"]

// const SECTIONS = ["Purpose", "Scope", "Requirements", "Roles & Responsibilities", "Compliance", "Review Cycle", "Appendix"]
// const DEFAULT_SECTIONS = ["Purpose", "Scope", "Requirements", "Roles & Responsibilities", "Compliance", "Review Cycle"]

// // ── PART A: POLICY GENERATOR PAGE ──
// export function PolicyGenerator() {
//   const { generatedPolicies, policiesCount, setActiveSection, setGeneratedPolicies, gaps } = useAppContext()
//   const { toast } = useToast()
//   const [activePolicyId, setActivePolicyId] = useState<string | null>(null)

//   const policies = Object.values(generatedPolicies)
//   const activeGap = activePolicyId ? gaps.find((g) => g.id === activePolicyId) ?? null : null

//   if (policiesCount === 0) {
//     return (
//       <div className="animate-in fade-in duration-200 flex min-h-[60vh] flex-col items-center justify-center text-center">
//         <Sparkles className="h-16 w-16 animate-pulse text-blue-400" strokeWidth={1.5} />
//         <h2 className="mt-6 font-display text-2xl font-bold text-zinc-100 text-balance">
//           Select a Gap to Generate a Policy
//         </h2>
//         <p className="mt-2 max-w-md text-sm text-zinc-400 text-pretty">
//           Open the Gap Analysis section, find a security gap, and click &quot;Policy (AI)&quot; to draft a NIST-compliant
//           remediation policy.
//         </p>
//         <Button
//           onClick={() => setActiveSection("gaps")}
//           className="mt-6 bg-blue-600 font-semibold text-white hover:bg-blue-500"
//         >
//           Go to Gap Analysis →
//         </Button>
//       </div>
//     )
//   }

//   const deletePolicy = (id: string) => {
//     setGeneratedPolicies((prev) => {
//       const n = { ...prev }
//       delete n[id]
//       return n
//     })
//     toast({ title: "Policy deleted", description: `Removed policy for ${id}` })
//   }

//   return (
//     <div className="animate-in fade-in duration-200 space-y-6">
//       <h2 className="font-display text-xl font-bold text-zinc-100">
//         Generated Policies <span className="text-zinc-500">({policiesCount})</span>
//       </h2>
//       <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
//         {policies.map((p) => {
//           const fnColors = FUNCTION_COLORS[p.function]
//           return (
//             <div key={p.controlId} className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
//               <div className="flex items-start justify-between gap-2">
//                 <div>
//                   <span className="font-mono text-sm font-medium text-emerald-400">{p.controlId}</span>
//                   <h3 className="mt-1 font-display text-base font-semibold text-zinc-100">{p.title}</h3>
//                 </div>
//                 <Badge className={cn("border", fnColors.bg, fnColors.text, fnColors.border)}>{p.function}</Badge>
//               </div>
//               <div className="mt-3 flex flex-wrap gap-2">
//                 <Badge variant="outline" className="border-blue-800 bg-blue-950 text-blue-400">
//                   {p.type}
//                 </Badge>
//                 <Badge variant="outline" className="border-zinc-700 bg-zinc-800 text-zinc-300">
//                   {p.language}
//                 </Badge>
//               </div>
//               <div className="mt-3 flex justify-between text-xs text-zinc-500">
//                 <span>{p.wordCount} words</span>
//                 <span className="text-zinc-600">{p.generatedAt}</span>
//               </div>
//               <div className="mt-4 flex flex-wrap gap-2">
//                 <Button
//                   size="sm"
//                   variant="secondary"
//                   onClick={() => setActivePolicyId(p.controlId)}
//                   className="bg-zinc-800 text-zinc-100 hover:bg-zinc-700"
//                 >
//                   View Policy
//                 </Button>
//                 <Button
//                   size="sm"
//                   variant="outline"
//                   onClick={() => simulateDownload(toast, "PDF")}
//                   className="border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
//                 >
//                   <FileDown className="mr-1 h-3 w-3" />
//                   PDF
//                 </Button>
//                 <Button
//                   size="sm"
//                   variant="outline"
//                   onClick={() => simulateDownload(toast, "DOCX")}
//                   className="border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
//                 >
//                   <FileText className="mr-1 h-3 w-3" />
//                   DOCX
//                 </Button>
//                 <Button
//                   size="sm"
//                   variant="outline"
//                   onClick={() => deletePolicy(p.controlId)}
//                   className="ml-auto border-rose-800 bg-zinc-900 text-rose-400 hover:bg-rose-950"
//                 >
//                   <Trash2 className="mr-1 h-3 w-3" />
//                   Delete
//                 </Button>
//               </div>
//             </div>
//           )
//         })}
//       </div>

//       <PolicySheet open={!!activePolicyId} onOpenChange={(o) => !o && setActivePolicyId(null)} gap={activeGap} />
//     </div>
//   )
// }

// function simulateDownload(toast: ReturnType<typeof useToast>["toast"], kind: string) {
//   toast({ title: `Preparing ${kind}...`, description: "Compiling document." })
//   setTimeout(() => {
//     toast({ title: `Policy ${kind} downloaded`, description: `Successfully exported as ${kind}.` })
//   }, 2000)
// }

// // ── PART B: POLICY SHEET ──
// interface PolicySheetProps {
//   open: boolean
//   onOpenChange: (open: boolean) => void
//   gap: Gap | null
// }

// export function PolicySheet({ open, onOpenChange, gap }: PolicySheetProps) {
//   const { aiConfig, setGeneratedPolicies, generatedPolicies } = useAppContext()
//   const { toast } = useToast()
//   const [language, setLanguage] = useState(aiConfig.language || "English")
//   const [policyType, setPolicyType] = useState("Security Policy")
//   const [detailLevel, setDetailLevel] = useState(aiConfig.detailLevel || "Standard")
//   const [sections, setSections] = useState<string[]>(DEFAULT_SECTIONS)
//   const [isGenerating, setIsGenerating] = useState(false)
//   const [policyMd, setPolicyMd] = useState<string | null>(null)
//   const [retryIn, setRetryIn] = useState(0)

//   useEffect(() => {
//     if (open && gap) {
//       const existing = generatedPolicies[gap.id]
//       setPolicyMd(existing?.markdown ?? null)
//       if (existing) {
//         setLanguage(existing.language)
//         setPolicyType(existing.type)
//         setDetailLevel(existing.detailLevel)
//       }
//     }
//     if (!open) {
//       setIsGenerating(false)
//       setRetryIn(0)
//     }
//   }, [open, gap, generatedPolicies])

//   const toggleSection = (s: string) => {
//     setSections((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
//   }

//   const wordCount = policyMd ? policyMd.trim().split(/\s+/).length : 0
//   const charCount = policyMd ? policyMd.length : 0

//   const generate = () => {
//     if (!gap) return
//     setIsGenerating(true)
//     setPolicyMd(null)

//     const fail = Math.random() < 0.1
//     if (fail) {
//       setTimeout(() => {
//         setIsGenerating(false)
//         toast({
//           variant: "destructive",
//           title: "Gemini API rate limit reached",
//           description: "Retrying automatically in 10 seconds...",
//         })
//         let n = 10
//         setRetryIn(n)
//         const iv = setInterval(() => {
//           n -= 1
//           setRetryIn(n)
//           if (n <= 0) {
//             clearInterval(iv)
//             setRetryIn(0)
//             generate()
//           }
//         }, 1000)
//       }, 1200)
//       return
//     }

//     setTimeout(() => {
//       const md = MOCK_POLICY_MARKDOWN
//       setPolicyMd(md)
//       setIsGenerating(false)
//       const wc = md.trim().split(/\s+/).length
//       setGeneratedPolicies((prev) => ({
//         ...prev,
//         [gap.id]: {
//           controlId: gap.id,
//           title: gap.title,
//           function: gap.function,
//           language,
//           type: policyType,
//           detailLevel,
//           markdown: md,
//           wordCount: wc,
//           generatedAt: new Date().toLocaleString(),
//         } as GeneratedPolicy,
//       }))
//       toast({ title: "Policy generated", description: `Draft ready for ${gap.id}` })
//     }, 2400)
//   }

//   const copyMd = () => {
//     if (!policyMd) return
//     navigator.clipboard?.writeText(policyMd)
//     toast({ title: "Copied", description: "Policy markdown copied to clipboard." })
//   }

//   return (
//     <Sheet open={open} onOpenChange={onOpenChange}>
//       <SheetContent
//         side="right"
//         className="w-full max-w-2xl overflow-hidden border-zinc-800 bg-zinc-950 p-0 sm:max-w-2xl"
//       >
//         <div className="flex h-full flex-col">
//           {/* Header */}
//           <SheetHeader className="space-y-2 border-b border-zinc-800 bg-zinc-900 p-6">
//             <SheetTitle className="flex items-center gap-2 font-display text-lg font-bold text-zinc-100">
//               <Sparkles className="h-5 w-5 text-blue-400" />
//               AI Policy Generator
//             </SheetTitle>
//             {gap && (
//               <div className="flex flex-wrap items-center gap-2 text-sm">
//                 <span className="font-mono text-emerald-400">{gap.id}</span>
//                 <span className="text-zinc-600">·</span>
//                 <span className="text-zinc-400">{gap.title}</span>
//               </div>
//             )}
//           </SheetHeader>

//           {/* Body */}
//           <div className="flex-1 overflow-y-auto p-6">
//             <div className="flex flex-col gap-6">
//               {/* Config */}
//               <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
//                 <h3 className="mb-4 font-display text-sm font-semibold text-zinc-300">Generation Settings</h3>
//                 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//                   <Field label="Output Language">
//                     <Select value={language} onValueChange={setLanguage}>
//                       <SelectTrigger className="border-zinc-700 bg-zinc-800 text-zinc-100">
//                         <SelectValue />
//                       </SelectTrigger>
//                       <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100 max-h-[260px]">
//                         {LANGUAGES.map((l) => (
//                           <SelectItem key={l} value={l}>
//                             {l}
//                           </SelectItem>
//                         ))}
//                       </SelectContent>
//                     </Select>
//                   </Field>
//                   <Field label="Document Type">
//                     <Select value={policyType} onValueChange={setPolicyType}>
//                       <SelectTrigger className="border-zinc-700 bg-zinc-800 text-zinc-100">
//                         <SelectValue />
//                       </SelectTrigger>
//                       <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
//                         {POLICY_TYPES.map((t) => (
//                           <SelectItem key={t} value={t}>
//                             {t}
//                           </SelectItem>
//                         ))}
//                       </SelectContent>
//                     </Select>
//                   </Field>
//                   <Field label="Detail Level" className="sm:col-span-2">
//                     <Select value={detailLevel} onValueChange={setDetailLevel}>
//                       <SelectTrigger className="border-zinc-700 bg-zinc-800 text-zinc-100">
//                         <SelectValue />
//                       </SelectTrigger>
//                       <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
//                         {DETAIL_LEVELS.map((d) => (
//                           <SelectItem key={d} value={d}>
//                             {d}
//                           </SelectItem>
//                         ))}
//                       </SelectContent>
//                     </Select>
//                   </Field>
//                 </div>

//                 <div className="mt-5">
//                   <Label className="text-xs uppercase tracking-wide text-zinc-500">Include Sections</Label>
//                   <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
//                     {SECTIONS.map((s) => (
//                       <label key={s} className="flex cursor-pointer items-center gap-2 text-sm text-zinc-300">
//                         <Checkbox
//                           checked={sections.includes(s)}
//                           onCheckedChange={() => toggleSection(s)}
//                           className="border-zinc-600 data-[state=checked]:bg-emerald-500 data-[state=checked]:text-zinc-950"
//                         />
//                         {s}
//                       </label>
//                     ))}
//                   </div>
//                 </div>
//               </div>

//               {/* Generate */}
//               <Button
//                 disabled={isGenerating || retryIn > 0 || !gap}
//                 onClick={generate}
//                 className="h-12 w-full bg-blue-600 font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
//               >
//                 {isGenerating ? (
//                   <>
//                     <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                     Gemini is writing...
//                   </>
//                 ) : retryIn > 0 ? (
//                   <>Retrying in {retryIn}s</>
//                 ) : (
//                   <>
//                     <Sparkles className="mr-2 h-4 w-4 animate-pulse" />
//                     Generate Policy with Gemini 1.5 Flash
//                   </>
//                 )}
//               </Button>

//               {/* Output */}
//               {!policyMd && !isGenerating ? (
//                 <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-800 bg-zinc-950 p-6 text-center">
//                   <FileText className="h-10 w-10 text-zinc-700" strokeWidth={1.5} />
//                   <p className="mt-3 text-sm text-zinc-500">Policy will appear here</p>
//                   <p className="mt-1 text-xs text-zinc-600">Configure settings above and click Generate</p>
//                 </div>
//               ) : isGenerating ? (
//                 <div className="rounded-xl bg-zinc-950 p-6">
//                   <SkeletonLine className="w-3/5 h-5" delay={0} />
//                   <div className="mt-4 space-y-2">
//                     <SkeletonLine className="w-full h-3.5" delay={100} />
//                     <SkeletonLine className="w-11/12 h-3.5" delay={200} />
//                     <SkeletonLine className="w-9/12 h-3.5" delay={300} />
//                     <SkeletonLine className="w-full h-3.5" delay={400} />
//                   </div>
//                   <SkeletonLine className="mt-5 w-2/5 h-4" delay={500} />
//                   <div className="mt-3 space-y-2">
//                     <SkeletonLine className="w-full h-3.5" delay={600} />
//                     <SkeletonLine className="w-11/12 h-3.5" delay={700} />
//                     <SkeletonLine className="w-4/5 h-3.5" delay={800} />
//                   </div>
//                   <SkeletonLine className="mt-5 w-1/3 h-4" delay={900} />
//                   <div className="mt-3 space-y-2">
//                     <SkeletonLine className="w-full h-3.5" delay={1000} />
//                     <SkeletonLine className="w-3/4 h-3.5" delay={1100} />
//                     <SkeletonLine className="w-full h-3.5" delay={1200} />
//                   </div>
//                   <div className="mt-6 flex items-center gap-2 text-sm text-blue-400">
//                     <span className="relative flex h-2 w-2">
//                       <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
//                       <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-400" />
//                     </span>
//                     Gemini is drafting your policy...
//                   </div>
//                 </div>
//               ) : (
//                 <div className="max-h-[500px] overflow-y-auto rounded-xl bg-zinc-950 p-6 border border-zinc-800">
//                   <div className="prose prose-invert max-w-none">
//                     <ReactMarkdown
//                       remarkPlugins={[remarkGfm]}
//                       components={{
//                         h1: ({ children }) => (
//                           <h1 className="mb-4 mt-6 border-l-4 border-emerald-400 pl-3 font-display text-xl font-bold text-zinc-100">
//                             {children}
//                           </h1>
//                         ),
//                         h2: ({ children }) => (
//                           <h2 className="mb-3 mt-5 font-display text-lg font-semibold text-zinc-200">{children}</h2>
//                         ),
//                         h3: ({ children }) => (
//                           <h3 className="mb-2 mt-4 font-display text-base font-semibold text-zinc-300">{children}</h3>
//                         ),
//                         p: ({ children }) => (
//                           <p className="mb-3 text-sm leading-relaxed text-zinc-400">{children}</p>
//                         ),
//                         ul: ({ children }) => <ul className="mb-3 list-disc space-y-1 pl-5">{children}</ul>,
//                         li: ({ children }) => <li className="text-sm text-zinc-400">{children}</li>,
//                         strong: ({ children }) => (
//                           <strong className="font-semibold text-emerald-400">{children}</strong>
//                         ),
//                         code: ({ children }) => (
//                           <code className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-xs text-blue-300">
//                             {children}
//                           </code>
//                         ),
//                         hr: () => <hr className="my-6 border-zinc-800" />,
//                         blockquote: ({ children }) => (
//                           <blockquote className="border-l-4 border-amber-400 pl-4 italic text-zinc-500">
//                             {children}
//                           </blockquote>
//                         ),
//                         em: ({ children }) => <em className="text-zinc-500">{children}</em>,
//                       }}
//                     >
//                       {policyMd}
//                     </ReactMarkdown>
//                   </div>
//                   <div className="mt-6 flex flex-wrap gap-3 border-t border-zinc-800 pt-4 text-xs text-zinc-600">
//                     <span>Generated in {language}</span>
//                     <span>·</span>
//                     <span>{policyType}</span>
//                     <span>·</span>
//                     <span>{detailLevel}</span>
//                     <span>·</span>
//                     <span>Gemini 1.5 Flash</span>
//                     <span>·</span>
//                     <span>{wordCount} words</span>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Footer */}
//           <TooltipProvider delayDuration={200}>
//             <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 bg-zinc-900 p-4">
//               <div className="flex flex-wrap gap-2">
//                 <Tooltip>
//                   <TooltipTrigger asChild>
//                     <span tabIndex={0}>
//                       <Button
//                         size="sm"
//                         variant="outline"
//                         disabled={!policyMd}
//                         onClick={() => simulateDownload(toast, "PDF")}
//                         className="border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 disabled:opacity-50"
//                       >
//                         <FileDown className="mr-1 h-3 w-3" />
//                         Download PDF
//                       </Button>
//                     </span>
//                   </TooltipTrigger>
//                   {!policyMd && (
//                     <TooltipContent className="border-zinc-700 bg-zinc-800 text-zinc-200">
//                       Generate a policy first
//                     </TooltipContent>
//                   )}
//                 </Tooltip>
//                 <Tooltip>
//                   <TooltipTrigger asChild>
//                     <span tabIndex={0}>
//                       <Button
//                         size="sm"
//                         variant="outline"
//                         disabled={!policyMd}
//                         onClick={() => simulateDownload(toast, "DOCX")}
//                         className="border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 disabled:opacity-50"
//                       >
//                         <FileText className="mr-1 h-3 w-3" />
//                         Download DOCX
//                       </Button>
//                     </span>
//                   </TooltipTrigger>
//                   {!policyMd && (
//                     <TooltipContent className="border-zinc-700 bg-zinc-800 text-zinc-200">
//                       Generate a policy first
//                     </TooltipContent>
//                   )}
//                 </Tooltip>
//               </div>
//               <div className="flex items-center gap-3">
//                 <Button
//                   size="sm"
//                   variant="ghost"
//                   disabled={!policyMd}
//                   onClick={copyMd}
//                   className="text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-50"
//                 >
//                   <Copy className="mr-1 h-3 w-3" />
//                   Copy Markdown
//                 </Button>
//                 {policyMd && (
//                   <span className="text-xs text-zinc-600">
//                     {wordCount} words · {charCount} chars
//                   </span>
//                 )}
//               </div>
//             </div>
//           </TooltipProvider>
//         </div>
//       </SheetContent>
//     </Sheet>
//   )
// }

// function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
//   return (
//     <div className={cn("flex flex-col gap-1.5", className)}>
//       <Label className="text-xs uppercase tracking-wide text-zinc-500">{label}</Label>
//       {children}
//     </div>
//   )
// }

// function SkeletonLine({ className, delay = 0 }: { className?: string; delay?: number }) {
//   return (
//     <div
//       className={cn("animate-pulse rounded bg-zinc-800", className)}
//       style={{ animationDelay: `${delay}ms` }}
//     />
//   )
// }


// version 2


"use client"

import { useEffect, useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import {
  Sparkles,
  FileText,
  FileDown,
  Copy,
  Loader2,
  Trash2,
} from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useAppContext, type GeneratedPolicy } from "@/context/app-context"
import { useToast } from "@/hooks/use-toast"
import { FUNCTION_COLORS, type Gap } from "@/lib/mock-data"
import { exportPolicyToDocx, exportElementToPDF } from "@/lib/export-utils"
import { cn } from "@/lib/utils"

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

const POLICY_TYPES = [
  "Security Policy",
  "Procedure Document",
  "Risk Assessment Report",
  "Incident Response Plan",
  "Access Control Policy",
  "Data Protection Policy",
  "Business Continuity Plan",
]

const DETAIL_LEVELS = ["Executive Summary", "Standard", "Technical Deep-Dive"]

const SECTIONS = ["Purpose", "Scope", "Requirements", "Roles & Responsibilities", "Compliance", "Review Cycle", "Appendix"]
const DEFAULT_SECTIONS = ["Purpose", "Scope", "Requirements", "Roles & Responsibilities", "Compliance", "Review Cycle"]

// ── PART A: POLICY GENERATOR PAGE ──
export function PolicyGenerator() {
  const { generatedPolicies, policiesCount, setActiveSection, setGeneratedPolicies, gaps } = useAppContext()
  const { toast } = useToast()
  const [activePolicyId, setActivePolicyId] = useState<string | null>(null)

  const policies = Object.values(generatedPolicies)
  const activeGap = activePolicyId ? gaps.find((g) => g.id === activePolicyId) ?? null : null

  if (policiesCount === 0) {
    return (
      <div className="animate-in fade-in duration-200 flex min-h-[60vh] flex-col items-center justify-center text-center">
        <Sparkles className="h-16 w-16 animate-pulse text-blue-400" strokeWidth={1.5} />
        <h2 className="mt-6 font-display text-2xl font-bold text-zinc-100 text-balance">
          Select a Gap to Generate a Policy
        </h2>
        <p className="mt-2 max-w-md text-sm text-zinc-400 text-pretty">
          Open the Gap Analysis section, find a security gap, and click &quot;Policy (AI)&quot; to draft a NIST-compliant
          remediation policy.
        </p>
        <Button
          onClick={() => setActiveSection("gaps")}
          className="mt-6 bg-blue-600 font-semibold text-white hover:bg-blue-500"
        >
          Go to Gap Analysis →
        </Button>
      </div>
    )
  }

  const deletePolicy = (id: string) => {
    setGeneratedPolicies((prev) => {
      const n = { ...prev }
      delete n[id]
      return n
    })
    toast({ title: "Policy deleted", description: `Removed policy for ${id}` })
  }

  return (
    <div className="animate-in fade-in duration-200 space-y-6">
      <h2 className="font-display text-xl font-bold text-zinc-100">
        Generated Policies <span className="text-zinc-500">({policiesCount})</span>
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {policies.map((p) => {
          const fnColors = FUNCTION_COLORS[p.function]
          return (
            <div key={p.controlId} className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-sm font-medium text-emerald-400">{p.controlId}</span>
                  <h3 className="mt-1 font-display text-base font-semibold text-zinc-100">{p.title}</h3>
                </div>
                <Badge className={cn("border", fnColors.bg, fnColors.text, fnColors.border)}>{p.function}</Badge>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="outline" className="border-blue-800 bg-blue-950 text-blue-400">
                  {p.type}
                </Badge>
                <Badge variant="outline" className="border-zinc-700 bg-zinc-800 text-zinc-300">
                  {p.language}
                </Badge>
              </div>
              <div className="mt-3 flex justify-between text-xs text-zinc-500">
                <span>{p.wordCount} words</span>
                <span className="text-zinc-600">{p.generatedAt}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setActivePolicyId(p.controlId)}
                  className="bg-zinc-800 text-zinc-100 hover:bg-zinc-700"
                >
                  View Policy
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => simulateDownload(toast, "PDF")}
                  className="border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                >
                  <FileDown className="mr-1 h-3 w-3" />
                  PDF
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => simulateDownload(toast, "DOCX")}
                  className="border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                >
                  <FileText className="mr-1 h-3 w-3" />
                  DOCX
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => deletePolicy(p.controlId)}
                  className="ml-auto border-rose-800 bg-zinc-900 text-rose-400 hover:bg-rose-950"
                >
                  <Trash2 className="mr-1 h-3 w-3" />
                  Delete
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      <PolicySheet open={!!activePolicyId} onOpenChange={(o) => !o && setActivePolicyId(null)} gap={activeGap} />
    </div>
  )
}

function simulateDownload(toast: ReturnType<typeof useToast>["toast"], kind: string) {
  toast({ title: `Preparing ${kind}...`, description: "Compiling document." })
  setTimeout(() => {
    toast({ title: `Policy ${kind} downloaded`, description: `Successfully exported as ${kind}. Please open the policy to export real generated ones.` })
  }, 2000)
}

// ── PART B: POLICY SHEET ──
interface PolicySheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  gap: Gap | null
}

export function PolicySheet({ open, onOpenChange, gap }: PolicySheetProps) {
  const { aiConfig, setGeneratedPolicies, generatedPolicies } = useAppContext()
  const { toast } = useToast()
  const [language, setLanguage] = useState(aiConfig.language || "English")
  const [policyType, setPolicyType] = useState("Security Policy")
  const [detailLevel, setDetailLevel] = useState(aiConfig.detailLevel || "Standard")
  const [sections, setSections] = useState<string[]>(DEFAULT_SECTIONS)
  const [isGenerating, setIsGenerating] = useState(false)
  const [policyMd, setPolicyMd] = useState<string | null>(null)

  useEffect(() => {
    if (open && gap) {
      const existing = generatedPolicies[gap.id]
      setPolicyMd(existing?.markdown ?? null)
      if (existing) {
        setLanguage(existing.language)
        setPolicyType(existing.type)
        setDetailLevel(existing.detailLevel)
      }
    }
    if (!open) {
      setIsGenerating(false)
    }
  }, [open, gap, generatedPolicies])

  const toggleSection = (s: string) => {
    setSections((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
  }

  const wordCount = policyMd ? policyMd.trim().split(/\s+/).length : 0
  const charCount = policyMd ? policyMd.length : 0

  // REAL API CALL TO GEMINI ROUTE
  const generate = async () => {
    if (!gap) return
    setIsGenerating(true)
    setPolicyMd(null)

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptType: 'policy',
          gapId: gap.id,
          gapTitle: gap.title,
          gapDescription: gap.description,
          function: gap.function,
          language,
          policyType,
          detailLevel,
          sections
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to connect to AI server')
      }

      const data = await response.json()
      const md = data.text

      setPolicyMd(md)
      const wc = md.trim().split(/\s+/).length

      setGeneratedPolicies((prev) => ({
        ...prev,
        [gap.id]: {
          controlId: gap.id,
          title: gap.title,
          function: gap.function,
          language,
          type: policyType,
          detailLevel,
          markdown: md,
          wordCount: wc,
          generatedAt: new Date().toLocaleString(),
        } as GeneratedPolicy,
      }))

      toast({ title: "Policy generated", description: `Draft ready for ${gap.id}` })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "Could not connect to the Gemini API. Please check your backend.",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const copyMd = () => {
    if (!policyMd) return
    navigator.clipboard?.writeText(policyMd)
    toast({ title: "Copied", description: "Policy markdown copied to clipboard." })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full max-w-2xl overflow-hidden border-zinc-800 bg-zinc-950 p-0 sm:max-w-2xl"
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <SheetHeader className="space-y-2 border-b border-zinc-800 bg-zinc-900 p-6">
            <SheetTitle className="flex items-center gap-2 font-display text-lg font-bold text-zinc-100">
              <Sparkles className="h-5 w-5 text-blue-400" />
              AI Policy Generator
            </SheetTitle>
            {gap && (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-mono text-emerald-400">{gap.id}</span>
                <span className="text-zinc-600">·</span>
                <span className="text-zinc-400">{gap.title}</span>
              </div>
            )}
          </SheetHeader>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="flex flex-col gap-6">
              {/* Config */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
                <h3 className="mb-4 font-display text-sm font-semibold text-zinc-300">Generation Settings</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Output Language">
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger className="border-zinc-700 bg-zinc-800 text-zinc-100">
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
                  </Field>
                  <Field label="Document Type">
                    <Select value={policyType} onValueChange={setPolicyType}>
                      <SelectTrigger className="border-zinc-700 bg-zinc-800 text-zinc-100">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
                        {POLICY_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="Detail Level" className="sm:col-span-2">
                    <Select value={detailLevel} onValueChange={setDetailLevel}>
                      <SelectTrigger className="border-zinc-700 bg-zinc-800 text-zinc-100">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
                        {DETAIL_LEVELS.map((d) => (
                          <SelectItem key={d} value={d}>
                            {d}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                </div>

                <div className="mt-5">
                  <Label className="text-xs uppercase tracking-wide text-zinc-500">Include Sections</Label>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                    {SECTIONS.map((s) => (
                      <label key={s} className="flex cursor-pointer items-center gap-2 text-sm text-zinc-300">
                        <Checkbox
                          checked={sections.includes(s)}
                          onCheckedChange={() => toggleSection(s)}
                          className="border-zinc-600 data-[state=checked]:bg-emerald-500 data-[state=checked]:text-zinc-950"
                        />
                        {s}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Generate */}
              <Button
                disabled={isGenerating || !gap}
                onClick={generate}
                className="h-12 w-full bg-blue-600 font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Gemini is writing...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4 animate-pulse" />
                    Generate Policy with Gemini 1.5 Flash
                  </>
                )}
              </Button>

              {/* Output */}
              {!policyMd && !isGenerating ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-800 bg-zinc-950 p-6 text-center">
                  <FileText className="h-10 w-10 text-zinc-700" strokeWidth={1.5} />
                  <p className="mt-3 text-sm text-zinc-500">Policy will appear here</p>
                  <p className="mt-1 text-xs text-zinc-600">Configure settings above and click Generate</p>
                </div>
              ) : isGenerating ? (
                <div className="rounded-xl bg-zinc-950 p-6">
                  <SkeletonLine className="w-3/5 h-5" delay={0} />
                  <div className="mt-4 space-y-2">
                    <SkeletonLine className="w-full h-3.5" delay={100} />
                    <SkeletonLine className="w-11/12 h-3.5" delay={200} />
                    <SkeletonLine className="w-9/12 h-3.5" delay={300} />
                    <SkeletonLine className="w-full h-3.5" delay={400} />
                  </div>
                  <SkeletonLine className="mt-5 w-2/5 h-4" delay={500} />
                  <div className="mt-3 space-y-2">
                    <SkeletonLine className="w-full h-3.5" delay={600} />
                    <SkeletonLine className="w-11/12 h-3.5" delay={700} />
                    <SkeletonLine className="w-4/5 h-3.5" delay={800} />
                  </div>
                  <SkeletonLine className="mt-5 w-1/3 h-4" delay={900} />
                  <div className="mt-3 space-y-2">
                    <SkeletonLine className="w-full h-3.5" delay={1000} />
                    <SkeletonLine className="w-3/4 h-3.5" delay={1100} />
                    <SkeletonLine className="w-full h-3.5" delay={1200} />
                  </div>
                  <div className="mt-6 flex items-center gap-2 text-sm text-blue-400">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-400" />
                    </span>
                    Gemini is drafting your policy...
                  </div>
                </div>
              ) : (
                <div className="max-h-[500px] overflow-y-auto rounded-xl bg-zinc-950 p-6 border border-zinc-800">
                  <div id={`policy-export-${gap?.id}`} className="prose prose-invert max-w-none">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        h1: ({ children }) => (
                          <h1 className="mb-4 mt-6 border-l-4 border-emerald-400 pl-3 font-display text-xl font-bold text-zinc-100">
                            {children}
                          </h1>
                        ),
                        h2: ({ children }) => (
                          <h2 className="mb-3 mt-5 font-display text-lg font-semibold text-zinc-200">{children}</h2>
                        ),
                        h3: ({ children }) => (
                          <h3 className="mb-2 mt-4 font-display text-base font-semibold text-zinc-300">{children}</h3>
                        ),
                        p: ({ children }) => (
                          <p className="mb-3 text-sm leading-relaxed text-zinc-400">{children}</p>
                        ),
                        ul: ({ children }) => <ul className="mb-3 list-disc space-y-1 pl-5">{children}</ul>,
                        li: ({ children }) => <li className="text-sm text-zinc-400">{children}</li>,
                        strong: ({ children }) => (
                          <strong className="font-semibold text-emerald-400">{children}</strong>
                        ),
                        code: ({ children }) => (
                          <code className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-xs text-blue-300">
                            {children}
                          </code>
                        ),
                        hr: () => <hr className="my-6 border-zinc-800" />,
                        blockquote: ({ children }) => (
                          <blockquote className="border-l-4 border-amber-400 pl-4 italic text-zinc-500">
                            {children}
                          </blockquote>
                        ),
                        em: ({ children }) => <em className="text-zinc-500">{children}</em>,
                      }}
                    >
                      {policyMd}
                    </ReactMarkdown>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3 border-t border-zinc-800 pt-4 text-xs text-zinc-600">
                    <span>Generated in {language}</span>
                    <span>·</span>
                    <span>{policyType}</span>
                    <span>·</span>
                    <span>{detailLevel}</span>
                    <span>·</span>
                    <span>Gemini 1.5 Flash</span>
                    <span>·</span>
                    <span>{wordCount} words</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <TooltipProvider delayDuration={200}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 bg-zinc-900 p-4">
              <div className="flex flex-wrap gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span tabIndex={0}>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!policyMd}
                        onClick={async () => {
                          toast({ title: "Generating PDF...", description: "Applying LaTeX styles..." });
                          await exportElementToPDF(`policy-export-${gap?.id}`, `${gap?.id}_policy`);
                          toast({ title: "PDF Exported", description: "Your executive summary is ready." });
                        }}
                        className="border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 disabled:opacity-50"
                      >
                        <FileDown className="mr-1 h-3 w-3" />
                        Download PDF
                      </Button>
                    </span>
                  </TooltipTrigger>
                  {!policyMd && (
                    <TooltipContent className="border-zinc-700 bg-zinc-800 text-zinc-200">
                      Generate a policy first
                    </TooltipContent>
                  )}
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span tabIndex={0}>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!policyMd}
                        onClick={async () => {
                          toast({ title: "Generating DOCX...", description: "Applying LaTeX styles..." });
                          await exportPolicyToDocx(policyMd || "", gap?.id || "policy");
                          toast({ title: "DOCX Exported", description: "Your executive summary is ready." });
                        }}
                        className="border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 disabled:opacity-50"
                      >
                        <FileText className="mr-1 h-3 w-3" />
                        Download DOCX
                      </Button>
                    </span>
                  </TooltipTrigger>
                  {!policyMd && (
                    <TooltipContent className="border-zinc-700 bg-zinc-800 text-zinc-200">
                      Generate a policy first
                    </TooltipContent>
                  )}
                </Tooltip>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={!policyMd}
                  onClick={copyMd}
                  className="text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-50"
                >
                  <Copy className="mr-1 h-3 w-3" />
                  Copy Markdown
                </Button>
                {policyMd && (
                  <span className="text-xs text-zinc-600">
                    {wordCount} words · {charCount} chars
                  </span>
                )}
              </div>
            </div>
          </TooltipProvider>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label className="text-xs uppercase tracking-wide text-zinc-500">{label}</Label>
      {children}
    </div>
  )
}

function SkeletonLine({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <div
      className={cn("animate-pulse rounded bg-zinc-800", className)}
      style={{ animationDelay: `${delay}ms` }}
    />
  )
}