"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { useRouter } from "next/navigation"
import ReactFlow, { Node, Edge, Background, BackgroundVariant } from "reactflow"
import "reactflow/dist/style.css"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { streamDebate, type CaseInput, type StreamEvent } from "@/lib/api"
import { ProviderSettings } from "@/components/demo/ProviderSettings"
import {
  loadHistory, saveRecord, deleteRecord,
  downloadJSON, downloadText,
  type DebateRecord,
} from "@/lib/history"
import {
  Loader2, Scale, Gavel, FileText, AlertCircle,
  Download, ChevronDown, ChevronUp, History,
  Trash2, ArrowRight, Clock,
} from "lucide-react"

// ── constants ─────────────────────────────────────────────────────────────────

const SAMPLE_CASES = [
  {
    label: "Contract Breach",
    case_type: "COMMERCIAL" as const,
    jurisdiction: "New York, USA",
    plaintiff_name: "TechCorp Inc.",
    defendant_name: "SupplierCo Ltd.",
    case_description:
      "TechCorp Inc. alleges that SupplierCo Ltd. breached a $2M software development contract by failing to deliver the agreed product on schedule and not meeting technical specifications. TechCorp seeks damages for lost revenue and costs incurred in finding an alternative vendor.",
  },
  {
    label: "Employment Discrimination",
    case_type: "CIVIL" as const,
    jurisdiction: "California, USA",
    plaintiff_name: "Jane Smith",
    defendant_name: "MegaCorp HR Dept.",
    case_description:
      "Jane Smith alleges she was passed over for promotion three consecutive times in favor of less-qualified male colleagues, constituting gender discrimination under Title VII. She also claims a hostile work environment after reporting the discrimination internally.",
  },
  {
    label: "IP Theft",
    case_type: "COMMERCIAL" as const,
    jurisdiction: "Delaware, USA",
    plaintiff_name: "InnovateTech LLC",
    defendant_name: "RivalSoft Corp.",
    case_description:
      "InnovateTech LLC claims RivalSoft Corp. stole proprietary trade secrets by hiring two former engineers who brought confidential AI algorithm source code to their new employer, which RivalSoft subsequently incorporated into their product.",
  },
]

const AGENT_STYLE: Record<string, { avatar: string; badge: string; initials: string }> = {
  PLAINTIFF:        { avatar: "bg-red-700",     badge: "bg-red-900/50 text-red-300 border-red-700",            initials: "PL" },
  DEFENDANT:        { avatar: "bg-emerald-700",  badge: "bg-emerald-900/50 text-emerald-300 border-emerald-700", initials: "DF" },
  JUDGE:            { avatar: "bg-amber-700",   badge: "bg-amber-900/50 text-amber-300 border-amber-700",      initials: "JG" },
  MEDIATOR:         { avatar: "bg-blue-700",    badge: "bg-blue-900/50 text-blue-300 border-blue-700",         initials: "MD" },
  EVIDENCE_ANALYST: { avatar: "bg-purple-700",  badge: "bg-purple-900/50 text-purple-300 border-purple-700",   initials: "EA" },
  LEGAL_RESEARCH:   { avatar: "bg-cyan-700",    badge: "bg-cyan-900/50 text-cyan-300 border-cyan-700",         initials: "LR" },
}
function agentStyle(role: string) {
  return AGENT_STYLE[role.toUpperCase()] ?? { avatar: "bg-slate-600", badge: "bg-slate-800 text-slate-300 border-slate-600", initials: role.slice(0, 2).toUpperCase() }
}

const CASE_TYPE_COLORS: Record<string, string> = {
  CIVIL:       "bg-blue-900/40 text-blue-300 border-blue-700",
  CRIMINAL:    "bg-red-900/40 text-red-300 border-red-700",
  COMMERCIAL:  "bg-emerald-900/40 text-emerald-300 border-emerald-700",
  FAMILY:      "bg-purple-900/40 text-purple-300 border-purple-700",
}

// ── types ─────────────────────────────────────────────────────────────────────

interface LiveResponse {
  role: string; position: string; argument: string
  legal_basis: string[]; evidence_used: string[]
  confidence: number; round: number; round_type: string
}
interface FinalResult {
  id: string; winner: string; confidence: number; judgment: string; settlement: string | null
}

// ── sub-components ────────────────────────────────────────────────────────────

function AgentMessage({ resp, isNew }: { resp: LiveResponse; isNew: boolean }) {
  const s = agentStyle(resp.role)
  return (
    <motion.div
      initial={isNew ? { opacity: 0, y: 14 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex gap-3 mb-5"
    >
      <div className={`flex-shrink-0 h-9 w-9 rounded-full ${s.avatar} flex items-center justify-center text-white text-xs font-bold shadow-lg`}>
        {s.initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          <span className="text-sm font-semibold text-white">{resp.role.replace(/_/g, " ")}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full border ${s.badge}`}>{resp.position}</span>
          <span className="text-xs text-slate-500 ml-auto tabular-nums">{Math.round(resp.confidence * 100)}% conf</span>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed mb-2">{resp.argument}</p>
        <Progress value={resp.confidence * 100} className="h-1 bg-[#1e3a5f] mb-2" />
        {resp.legal_basis.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {resp.legal_basis.slice(0, 3).map((b, i) => (
              <span key={i} className="text-xs bg-[#1e3a5f] text-slate-400 rounded px-2 py-0.5 truncate max-w-[220px]">{b}</span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}

function ExpandableBlock({
  title, content, icon, borderColor, titleColor, defaultOpen = false,
}: {
  title: string; content: string; icon: React.ReactNode
  borderColor: string; titleColor: string; defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className={`rounded-lg border ${borderColor} p-3`}>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 text-left"
      >
        {icon}
        <p className={`text-xs font-semibold uppercase tracking-wider flex-1 ${titleColor}`}>{title}</p>
        {open
          ? <ChevronUp className={`h-3.5 w-3.5 ${titleColor}`} />
          : <ChevronDown className={`h-3.5 w-3.5 ${titleColor}`} />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <p className="text-xs text-slate-300 leading-relaxed mt-3 whitespace-pre-wrap">{content}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function HistoryCard({ record, onDelete }: { record: DebateRecord; onDelete: () => void }) {
  const router = useRouter()
  const winnerIsPlaintiff = record.winner === record.plaintiff
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -12 }}
      className="group rounded-xl border border-[#1e3a5f] bg-[#0d1f3c] p-4 hover:border-[#c9a84c]/40 transition-all duration-200 cursor-pointer"
      onClick={() => router.push(`/debate/${record.id}`)}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-semibold text-white leading-tight line-clamp-2 flex-1">{record.case_title}</p>
        <button
          onClick={e => { e.stopPropagation(); onDelete() }}
          className="opacity-0 group-hover:opacity-100 flex-shrink-0 text-slate-600 hover:text-red-400 transition-all"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-1.5 mb-3">
        <span className={`text-xs px-2 py-0.5 rounded-full border ${CASE_TYPE_COLORS[record.case_type] ?? "bg-slate-800 text-slate-400 border-slate-700"}`}>
          {record.case_type}
        </span>
        <span className="text-xs text-slate-600">·</span>
        <span className="text-xs text-slate-500 truncate">{record.jurisdiction}</span>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 text-center">
          <p className="text-xs text-slate-500 mb-0.5">Plaintiff</p>
          <p className={`text-xs font-medium truncate ${winnerIsPlaintiff ? "text-red-300" : "text-slate-400"}`}>{record.plaintiff}</p>
        </div>
        <div className="text-slate-600 text-xs font-bold">vs</div>
        <div className="flex-1 text-center">
          <p className="text-xs text-slate-500 mb-0.5">Defendant</p>
          <p className={`text-xs font-medium truncate ${!winnerIsPlaintiff ? "text-emerald-300" : "text-slate-400"}`}>{record.defendant}</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Gavel className="h-3 w-3 text-amber-500" />
          <span className="text-xs text-amber-400 font-medium truncate max-w-[120px]">{record.winner}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-slate-600">
          <Clock className="h-3 w-3" />
          {new Date(record.created_at).toLocaleDateString()}
        </div>
      </div>

      <div className="mt-2 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-xs text-[#c9a84c] flex items-center gap-1">
          View full debate <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </motion.div>
  )
}

// ── React Flow ─────────────────────────────────────────────────────────────────

const WF_NODES: Node[] = [
  { id: "1", position: { x: 0,   y: 40 }, data: { label: "Case\nParser" },     style: { background: "#1e3a5f", color: "#fff", border: "1px solid #c9a84c", borderRadius: 8, padding: "8px 14px", fontSize: 11, whiteSpace: "pre" } },
  { id: "2", position: { x: 130, y: 40 }, data: { label: "Issue\nExtraction" },style: { background: "#1e3a5f", color: "#fff", border: "1px solid #334d70", borderRadius: 8, padding: "8px 14px", fontSize: 11, whiteSpace: "pre" } },
  { id: "3", position: { x: 260, y: 40 }, data: { label: "Legal\nResearch" },   style: { background: "#1e3a5f", color: "#fff", border: "1px solid #334d70", borderRadius: 8, padding: "8px 14px", fontSize: 11, whiteSpace: "pre" } },
  { id: "4", position: { x: 390, y: 0  }, data: { label: "Plaintiff\nAgent" },  style: { background: "#7f1d1d", color: "#fca5a5", border: "1px solid #dc2626", borderRadius: 8, padding: "8px 14px", fontSize: 11, whiteSpace: "pre" } },
  { id: "5", position: { x: 390, y: 80 }, data: { label: "Defendant\nAgent" },  style: { background: "#14532d", color: "#86efac", border: "1px solid #16a34a", borderRadius: 8, padding: "8px 14px", fontSize: 11, whiteSpace: "pre" } },
  { id: "6", position: { x: 520, y: 40 }, data: { label: "Rebuttal" },          style: { background: "#3b0764", color: "#d8b4fe", border: "1px solid #9333ea", borderRadius: 8, padding: "8px 14px", fontSize: 11 } },
  { id: "7", position: { x: 640, y: 40 }, data: { label: "Negotiation" },       style: { background: "#1e3a5f", color: "#93c5fd", border: "1px solid #3b82f6", borderRadius: 8, padding: "8px 14px", fontSize: 11 } },
  { id: "8", position: { x: 770, y: 40 }, data: { label: "Judge\nAgent" },      style: { background: "#78350f", color: "#fcd34d", border: "1px solid #d97706", borderRadius: 8, padding: "8px 14px", fontSize: 11, whiteSpace: "pre" } },
  { id: "9", position: { x: 900, y: 40 }, data: { label: "Report" },            style: { background: "#1e3a5f", color: "#c9a84c", border: "1px solid #c9a84c", borderRadius: 8, padding: "8px 14px", fontSize: 11 } },
]
const WF_EDGES: Edge[] = [
  { id: "e1-2", source: "1", target: "2", style: { stroke: "#334d70" } },
  { id: "e2-3", source: "2", target: "3", style: { stroke: "#334d70" } },
  { id: "e3-4", source: "3", target: "4", style: { stroke: "#334d70" } },
  { id: "e3-5", source: "3", target: "5", style: { stroke: "#334d70" } },
  { id: "e4-6", source: "4", target: "6", style: { stroke: "#334d70" } },
  { id: "e5-6", source: "5", target: "6", style: { stroke: "#334d70" } },
  { id: "e6-7", source: "6", target: "7", style: { stroke: "#334d70" } },
  { id: "e7-8", source: "7", target: "8", style: { stroke: "#334d70" } },
  { id: "e8-9", source: "8", target: "9", style: { stroke: "#c9a84c" } },
]

// ── main page ─────────────────────────────────────────────────────────────────

export default function DemoPage() {
  const [form, setForm] = useState<CaseInput>({
    case_description: "", case_type: "COMMERCIAL",
    jurisdiction: "", plaintiff_name: "", defendant_name: "",
  })
  const [responses, setResponses] = useState<LiveResponse[]>([])
  const [newestId, setNewestId] = useState(-1)
  const [currentRound, setCurrentRound] = useState("")
  const [finalResult, setFinalResult] = useState<FinalResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [history, setHistory] = useState<DebateRecord[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)
  const leftColRef = useRef<HTMLDivElement>(null)
  const [colHeight, setColHeight] = useState(0)

  // Sync middle/right column height to left column via ResizeObserver
  useEffect(() => {
    const el = leftColRef.current
    if (!el) return
    setColHeight(el.offsetHeight)
    const obs = new ResizeObserver(() => setColHeight(el.offsetHeight))
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  useEffect(() => { loadHistory().then(setHistory) }, [])

  const fillSample = useCallback((s: typeof SAMPLE_CASES[0]) => {
    setForm({ case_description: s.case_description, case_type: s.case_type, jurisdiction: s.jurisdiction, plaintiff_name: s.plaintiff_name, defendant_name: s.defendant_name })
    setResponses([]); setFinalResult(null); setError(null)
  }, [])

  const handleRun = async () => {
    if (!form.case_description.trim()) return
    setLoading(true); setError(null); setResponses([]); setFinalResult(null); setNewestId(-1)
    let idx = 0
    const captured: LiveResponse[] = []

    try {
      for await (const event of streamDebate(form)) {
        if (event.type === "agent_response") {
          const r: LiveResponse = {
            role: event.role, position: event.position, argument: event.argument,
            legal_basis: event.legal_basis, evidence_used: event.evidence_used,
            confidence: event.confidence, round: event.round, round_type: event.round_type,
          }
          captured.push(r)
          setCurrentRound(`Round ${event.round}: ${event.round_type}`)
          setNewestId(idx++)
          setResponses(prev => [...prev, r])
          setTimeout(() => {
            scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
          }, 50)
        } else if (event.type === "debate_complete") {
          setFinalResult({ id: event.case_id, winner: event.winner, confidence: event.confidence, judgment: event.judgment, settlement: event.settlement })
          const record: DebateRecord = {
            id: event.case_id,
            case_title: (form.case_title || form.case_description.slice(0, 60)).trim(),
            case_type: form.case_type,
            plaintiff: form.plaintiff_name || "Plaintiff",
            defendant: form.defendant_name || "Defendant",
            jurisdiction: form.jurisdiction || "—",
            winner: event.winner,
            confidence: event.confidence,
            judgment: event.judgment,
            settlement: event.settlement,
            round_count: new Set(captured.map(r => r.round)).size,
            agent_count: captured.length,
            created_at: new Date().toISOString(),
            responses: captured,
          }
          // Optimistic update — show immediately, then sync from DB
          setHistory(prev => [record, ...prev.filter(h => h.id !== record.id)])
          await saveRecord(record)
          loadHistory().then(setHistory)
        } else if (event.type === "error") {
          throw new Error(event.message)
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Stream failed")
    } finally {
      setLoading(false); setCurrentRound("")
    }
  }

  const handleDelete = (id: string) => {
    deleteRecord(id).then(() => loadHistory().then(setHistory))
  }

  const handleDownload = (fmt: "json" | "txt") => {
    if (!finalResult) return
    const record = history.find(h => h.id === finalResult.id)
    if (!record) return
    if (fmt === "json") downloadJSON(record)
    else downloadText(record)
  }

  // win probability
  const pAvg = responses.filter(r => r.role === "PLAINTIFF").reduce((s, r) => s + r.confidence, 0) /
    (responses.filter(r => r.role === "PLAINTIFF").length || 1)
  const dAvg = responses.filter(r => r.role === "DEFENDANT").reduce((s, r) => s + r.confidence, 0) /
    (responses.filter(r => r.role === "DEFENDANT").length || 1)
  const total = pAvg + dAvg || 1
  const pWin = Math.round((pAvg / total) * 100)
  const dWin = 100 - pWin

  // group by round
  const rounds = responses.reduce<Map<string, LiveResponse[]>>((m, r) => {
    const key = `${r.round}::${r.round_type}`
    if (!m.has(key)) m.set(key, [])
    m.get(key)!.push(r); return m
  }, new Map())

  const allEvidence = [...new Set(responses.flatMap(r => r.evidence_used))]

  return (
    <div className="min-h-screen bg-[#060e1e] py-8">
      <div className="container">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Live Debate Demo</h1>
          <p className="text-slate-400">Input a legal case and watch six AI agents debate it in real time via streaming.</p>
        </div>

        {/* ── Main 3-column grid ── */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr_300px] items-stretch">

          {/* ── Left ── */}
          <div ref={leftColRef} className="flex flex-col gap-4">
            {/* Case Input */}
            <Card className="border-[#1e3a5f] bg-[#0a1628]">
              <CardHeader className="pb-3">
                <CardTitle className="text-base text-white flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#c9a84c]" /> Case Input
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Case Description *</label>
                  <Textarea
                    className="bg-[#0d1f3c] border-[#1e3a5f] text-white placeholder:text-slate-600 min-h-[120px] text-sm resize-none"
                    placeholder="Describe the legal case…"
                    value={form.case_description}
                    onChange={e => setForm(p => ({ ...p, case_description: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Case Type</label>
                  <Select value={form.case_type} onValueChange={v => setForm(p => ({ ...p, case_type: v as CaseInput["case_type"] }))}>
                    <SelectTrigger className="bg-[#0d1f3c] border-[#1e3a5f] text-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-[#0d1f3c] border-[#1e3a5f]">
                      <SelectItem value="CIVIL">Civil</SelectItem>
                      <SelectItem value="CRIMINAL">Criminal</SelectItem>
                      <SelectItem value="COMMERCIAL">Commercial</SelectItem>
                      <SelectItem value="FAMILY">Family</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Jurisdiction</label>
                  <Input className="bg-[#0d1f3c] border-[#1e3a5f] text-white placeholder:text-slate-600" placeholder="e.g. New York, USA" value={form.jurisdiction} onChange={e => setForm(p => ({ ...p, jurisdiction: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">Plaintiff</label>
                    <Input className="bg-[#0d1f3c] border-[#1e3a5f] text-white placeholder:text-slate-600" placeholder="Name" value={form.plaintiff_name} onChange={e => setForm(p => ({ ...p, plaintiff_name: e.target.value }))} />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">Defendant</label>
                    <Input className="bg-[#0d1f3c] border-[#1e3a5f] text-white placeholder:text-slate-600" placeholder="Name" value={form.defendant_name} onChange={e => setForm(p => ({ ...p, defendant_name: e.target.value }))} />
                  </div>
                </div>
                <Button
                  className="w-full bg-[#c9a84c] hover:bg-[#b8943e] text-black font-semibold"
                  onClick={handleRun}
                  disabled={loading || !form.case_description.trim()}
                >
                  {loading
                    ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Streaming…</>
                    : <><Scale className="mr-2 h-4 w-4" />Run Debate</>}
                </Button>
                {loading && currentRound && (
                  <p className="text-xs text-[#c9a84c] text-center animate-pulse">{currentRound}</p>
                )}
              </CardContent>
            </Card>

            {/* Sample Cases */}
            <Card className="border-[#1e3a5f] bg-[#0a1628]">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs text-slate-400 uppercase tracking-wider">Sample Cases</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-0">
                {SAMPLE_CASES.map(s => (
                  <button key={s.label} onClick={() => fillSample(s)}
                    className="w-full text-left rounded-lg border border-[#1e3a5f] bg-[#0d1f3c] px-3 py-2.5 hover:border-[#c9a84c]/40 transition-colors">
                    <p className="text-sm font-medium text-white">{s.label}</p>
                    <p className="text-xs text-slate-500">{s.case_type} · {s.jurisdiction}</p>
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* Provider Settings */}
            <ProviderSettings />
          </div>

          {/* ── Middle: Debate Conversation ── */}
          <div className="flex flex-col min-h-0">
            <Card
              className="border-[#1e3a5f] bg-[#0a1628] flex flex-col"
              style={colHeight ? { height: colHeight } : undefined}
            >
              <CardHeader className="pb-3 flex-shrink-0">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base text-white flex items-center gap-2">
                    <Scale className="h-4 w-4 text-[#c9a84c]" />
                    Debate Conversation
                    {loading && (
                      <span className="flex items-center gap-1.5 text-xs text-[#c9a84c]">
                        <span className="h-2 w-2 rounded-full bg-[#c9a84c] animate-pulse" />
                        Streaming
                      </span>
                    )}
                  </CardTitle>
                  {finalResult && (
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" variant="outline" className="h-7 text-xs border-[#1e3a5f] bg-[#0d1f3c] text-slate-300 hover:bg-[#1e3a5f]"
                        onClick={() => handleDownload("txt")}>
                        <Download className="h-3 w-3 mr-1" /> TXT
                      </Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs border-[#1e3a5f] bg-[#0d1f3c] text-slate-300 hover:bg-[#1e3a5f]"
                        onClick={() => handleDownload("json")}>
                        <Download className="h-3 w-3 mr-1" /> JSON
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent className="flex-1 p-0 flex flex-col min-h-0">
                {/* Scroll area is bounded by the card height (= left column height) */}
                <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 pb-4 min-h-0">
                  {error && (
                    <div className="flex items-start gap-2 rounded-lg border border-red-800 bg-red-950/50 p-3 mb-4">
                      <AlertCircle className="h-4 w-4 text-red-400 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-red-300">{error}</p>
                    </div>
                  )}
                  {responses.length === 0 && !loading && !error && (
                    <div className="flex flex-col items-center justify-center min-h-[200px] pt-16 text-center">
                      <Scale className="h-14 w-14 text-[#1e3a5f] mb-3" />
                      <p className="text-sm text-slate-500 mb-1">No debate running</p>
                      <p className="text-xs text-slate-600">Input a case and click "Run Debate" to begin</p>
                    </div>
                  )}

                  <AnimatePresence>
                    {Array.from(rounds.entries()).map(([key, resps]) => {
                      const [rndNum, rndType] = key.split("::")
                      return (
                        <div key={key}>
                          <div className="flex items-center gap-2 my-5">
                            <Separator className="bg-[#1e3a5f] flex-1" />
                            <span className="text-xs text-[#c9a84c] px-3 py-1 rounded-full border border-[#c9a84c]/30 bg-[#c9a84c]/5 whitespace-nowrap font-medium">
                              Round {rndNum} · {rndType.replace(/_/g, " ")}
                            </span>
                            <Separator className="bg-[#1e3a5f] flex-1" />
                          </div>
                          {resps.map((r, i) => (
                            <AgentMessage key={`${key}-${i}`} resp={r} isNew={responses.indexOf(r) === newestId} />
                          ))}
                        </div>
                      )
                    })}
                  </AnimatePresence>

                  {loading && responses.length > 0 && (
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-2 pl-12">
                      <Loader2 className="h-3 w-3 animate-spin" /> Agent responding…
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ── Right: Analysis Panel ── */}
          <div
            className="flex flex-col gap-4 min-h-0"
            style={colHeight ? { height: colHeight } : undefined}
          >
            <Card className="border-[#1e3a5f] bg-[#0a1628] flex-shrink-0">
              <CardHeader className="pb-3">
                <CardTitle className="text-base text-white">Analysis Panel</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {responses.length === 0 && !loading && (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Scale className="h-10 w-10 text-[#1e3a5f] mb-2" />
                    <p className="text-sm text-slate-500">Run a debate to see live analysis</p>
                  </div>
                )}

                {(responses.length > 0 || loading) && (
                  <>
                    {/* Win Probability */}
                    <div>
                      <p className="text-xs text-[#c9a84c] uppercase tracking-wider mb-3">Win Probability</p>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-400 truncate max-w-[140px]">{form.plaintiff_name || "Plaintiff"}</span>
                            <span className="text-red-400 font-medium tabular-nums">{pWin}%</span>
                          </div>
                          <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} style={{ transformOrigin: "left" }} transition={{ duration: 0.8 }}>
                            <Progress value={pWin} className="h-2 bg-[#1e3a5f] [&>div]:bg-red-500" />
                          </motion.div>
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-400 truncate max-w-[140px]">{form.defendant_name || "Defendant"}</span>
                            <span className="text-emerald-400 font-medium tabular-nums">{dWin}%</span>
                          </div>
                          <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} style={{ transformOrigin: "left" }} transition={{ duration: 0.8, delay: 0.15 }}>
                            <Progress value={dWin} className="h-2 bg-[#1e3a5f] [&>div]:bg-emerald-500" />
                          </motion.div>
                        </div>
                      </div>
                    </div>

                    {/* Evidence */}
                    {allEvidence.length > 0 && (
                      <>
                        <Separator className="bg-[#1e3a5f]" />
                        <div>
                          <p className="text-xs text-[#c9a84c] uppercase tracking-wider mb-2">Evidence Cited</p>
                          <ul className="space-y-1">
                            {allEvidence.slice(0, 6).map((e, i) => (
                              <li key={i} className="text-xs text-slate-400 flex items-start gap-1.5">
                                <span className="text-slate-600 mt-0.5 flex-shrink-0">▸</span>
                                <span className="leading-relaxed">{e}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </>
                    )}

                    {/* Final Judgment + Settlement — expandable, no clamp */}
                    {finalResult && (
                      <>
                        <Separator className="bg-[#1e3a5f]" />
                        <ExpandableBlock
                          title="Final Judgment"
                          content={`${finalResult.judgment}\n\nWinner: ${finalResult.winner}`}
                          icon={<Gavel className="h-4 w-4 text-amber-400 flex-shrink-0" />}
                          borderColor="border-amber-700 bg-amber-950/20"
                          titleColor="text-amber-400"
                        />
                        {finalResult.settlement && (
                          <ExpandableBlock
                            title="Settlement Proposal"
                            content={finalResult.settlement}
                            icon={<FileText className="h-4 w-4 text-blue-400 flex-shrink-0" />}
                            borderColor="border-blue-700 bg-blue-950/20"
                            titleColor="text-blue-400"
                          />
                        )}

                        {/* Download row */}
                        <Separator className="bg-[#1e3a5f]" />
                        <div>
                          <p className="text-xs text-slate-500 mb-2">Download transcript</p>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="flex-1 h-8 text-xs border-[#1e3a5f] bg-[#0d1f3c] text-slate-300 hover:bg-[#1e3a5f]"
                              onClick={() => handleDownload("txt")}>
                              <Download className="h-3 w-3 mr-1" /> .TXT
                            </Button>
                            <Button size="sm" variant="outline" className="flex-1 h-8 text-xs border-[#1e3a5f] bg-[#0d1f3c] text-slate-300 hover:bg-[#1e3a5f]"
                              onClick={() => handleDownload("json")}>
                              <Download className="h-3 w-3 mr-1" /> .JSON
                            </Button>
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}
              </CardContent>
            </Card>

            {/* ── Debate History ── */}
            <Card className="border-[#1e3a5f] bg-[#0a1628] flex flex-col flex-1 min-h-0">
              <CardHeader className="pb-2 flex-shrink-0">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm text-white flex items-center gap-2">
                    <History className="h-4 w-4 text-[#c9a84c]" />
                    Debate History
                    {history.length > 0 && (
                      <span className="text-xs text-slate-500 font-normal">({history.length})</span>
                    )}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-0 flex-1 overflow-y-auto pb-4 px-4">
                {history.length === 0 ? (
                  <div className="text-center py-6">
                    <History className="h-8 w-8 text-[#1e3a5f] mx-auto mb-2" />
                    <p className="text-xs text-slate-600">No debates yet</p>
                  </div>
                ) : (
                  <div className="space-y-3 pr-1">
                    <AnimatePresence>
                      {history.map(record => (
                        <HistoryCard
                          key={record.id}
                          record={record}
                          onDelete={() => handleDelete(record.id)}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* ── Workflow Graph ── */}
        <div className="mt-8">
          <Card className="border-[#1e3a5f] bg-[#0a1628]">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-white">Debate Workflow Graph</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div style={{ height: 200 }} className="rounded-b-lg overflow-hidden">
                <ReactFlow nodes={WF_NODES} edges={WF_EDGES} fitView fitViewOptions={{ padding: 0.3 }}
                  nodesDraggable={false} nodesConnectable={false} elementsSelectable={false}
                  zoomOnScroll={false} panOnDrag={false}>
                  <Background variant={BackgroundVariant.Dots} color="#1e3a5f" gap={20} />
                </ReactFlow>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
