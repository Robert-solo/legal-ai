"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { loadHistory, downloadJSON, downloadText, type DebateRecord } from "@/lib/history"
import {
  ArrowLeft, Scale, Gavel, FileText, Download,
  ChevronDown, ChevronUp, Clock, Users, BookOpen,
  AlertCircle, TrendingUp, Award,
} from "lucide-react"

// ── constants ─────────────────────────────────────────────────────────────────

const AGENT_STYLE: Record<string, { avatar: string; badge: string; initials: string; name: string }> = {
  PLAINTIFF:        { avatar: "bg-red-700",     badge: "bg-red-900/50 text-red-300 border-red-700",            initials: "PL", name: "Plaintiff" },
  DEFENDANT:        { avatar: "bg-emerald-700",  badge: "bg-emerald-900/50 text-emerald-300 border-emerald-700", initials: "DF", name: "Defendant" },
  JUDGE:            { avatar: "bg-amber-700",   badge: "bg-amber-900/50 text-amber-300 border-amber-700",      initials: "JG", name: "Judge" },
  MEDIATOR:         { avatar: "bg-blue-700",    badge: "bg-blue-900/50 text-blue-300 border-blue-700",         initials: "MD", name: "Mediator" },
  EVIDENCE_ANALYST: { avatar: "bg-purple-700",  badge: "bg-purple-900/50 text-purple-300 border-purple-700",   initials: "EA", name: "Evidence Analyst" },
  LEGAL_RESEARCH:   { avatar: "bg-cyan-700",    badge: "bg-cyan-900/50 text-cyan-300 border-cyan-700",         initials: "LR", name: "Legal Research" },
}

function agentStyle(role: string) {
  return AGENT_STYLE[role.toUpperCase()] ?? {
    avatar: "bg-slate-600",
    badge: "bg-slate-800 text-slate-300 border-slate-600",
    initials: role.slice(0, 2).toUpperCase(),
    name: role.replace(/_/g, " "),
  }
}

const CASE_TYPE_COLORS: Record<string, string> = {
  CIVIL:       "bg-blue-900/40 text-blue-300 border-blue-700",
  CRIMINAL:    "bg-red-900/40 text-red-300 border-red-700",
  COMMERCIAL:  "bg-emerald-900/40 text-emerald-300 border-emerald-700",
  FAMILY:      "bg-purple-900/40 text-purple-300 border-purple-700",
}

const ROUND_ICONS: Record<string, string> = {
  OPENING:          "⚖️",
  EVIDENCE:         "🔍",
  CROSS_EXAMINATION:"❓",
  ARGUMENTS:        "💬",
  NEGOTIATION:      "🤝",
  JUDGMENT:         "🔨",
}

// ── sub-components ────────────────────────────────────────────────────────────

function AgentMessage({
  resp, index,
}: {
  resp: DebateRecord["responses"][0]
  index: number
}) {
  const s = agentStyle(resp.role)
  const [expanded, setExpanded] = useState(true)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className="flex gap-4 mb-6"
    >
      <div className={`flex-shrink-0 h-10 w-10 rounded-full ${s.avatar} flex items-center justify-center text-white text-xs font-bold shadow-lg ring-2 ring-white/10`}>
        {s.initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className="text-sm font-semibold text-white">{s.name}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full border ${s.badge}`}>{resp.position}</span>
          <span className="text-xs text-slate-500 ml-auto tabular-nums">{Math.round(resp.confidence * 100)}% confidence</span>
          <button onClick={() => setExpanded(e => !e)} className="text-slate-600 hover:text-slate-400">
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        <Progress value={resp.confidence * 100} className="h-1 bg-[#1e3a5f] mb-3 [&>div]:bg-current" />

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <p className="text-sm text-slate-300 leading-relaxed mb-3">{resp.argument}</p>

              {resp.legal_basis.length > 0 && (
                <div className="mb-2">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1.5">Legal Basis</p>
                  <div className="flex flex-wrap gap-1.5">
                    {resp.legal_basis.map((b, i) => (
                      <span key={i} className="text-xs bg-[#1e3a5f] text-slate-400 rounded px-2 py-0.5">{b}</span>
                    ))}
                  </div>
                </div>
              )}

              {resp.evidence_used.length > 0 && (
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1.5">Evidence</p>
                  <ul className="space-y-1">
                    {resp.evidence_used.map((e, i) => (
                      <li key={i} className="text-xs text-slate-400 flex items-start gap-1.5">
                        <span className="text-slate-600 mt-0.5 flex-shrink-0">▸</span>
                        <span>{e}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

function ExpandableSection({
  title, content, icon, borderColor, titleColor, defaultOpen = true,
}: {
  title: string; content: string; icon: React.ReactNode
  borderColor: string; titleColor: string; defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className={`rounded-xl border ${borderColor} p-4`}>
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center gap-2.5 text-left mb-1">
        {icon}
        <p className={`text-sm font-semibold uppercase tracking-wider flex-1 ${titleColor}`}>{title}</p>
        {open
          ? <ChevronUp className={`h-4 w-4 ${titleColor}`} />
          : <ChevronDown className={`h-4 w-4 ${titleColor}`} />}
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
            <p className="text-sm text-slate-300 leading-relaxed mt-3 whitespace-pre-wrap">{content}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function StatBadge({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="rounded-lg border border-[#1e3a5f] bg-[#0d1f3c] px-4 py-3 text-center">
      <p className={`text-xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
    </div>
  )
}

// ── main page ─────────────────────────────────────────────────────────────────

export default function DebateDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [record, setRecord] = useState<DebateRecord | null>(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    loadHistory().then(history => {
      const found = history.find(r => r.id === id)
      if (found) setRecord(found)
      else setNotFound(true)
    })
  }, [id])

  if (notFound) {
    return (
      <div className="min-h-screen bg-[#060e1e] flex flex-col items-center justify-center gap-4">
        <AlertCircle className="h-12 w-12 text-slate-600" />
        <p className="text-slate-400 text-lg">Debate not found</p>
        <p className="text-slate-600 text-sm">This debate may have been deleted or doesn't exist.</p>
        <Button onClick={() => router.push("/demo")} variant="outline" className="border-[#1e3a5f] text-slate-300 hover:bg-[#1e3a5f]">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Demo
        </Button>
      </div>
    )
  }

  if (!record) {
    return (
      <div className="min-h-screen bg-[#060e1e] flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-500">
          <div className="h-5 w-5 border-2 border-slate-600 border-t-[#c9a84c] rounded-full animate-spin" />
          Loading debate…
        </div>
      </div>
    )
  }

  // ── derived data ──────────────────────────────────────────────────────────

  const byRound = record.responses.reduce<Map<string, typeof record.responses>>((m, r) => {
    const key = `${r.round}::${r.round_type}`
    if (!m.has(key)) m.set(key, [])
    m.get(key)!.push(r)
    return m
  }, new Map())

  const pResps = record.responses.filter(r => r.role === "PLAINTIFF")
  const dResps = record.responses.filter(r => r.role === "DEFENDANT")
  const pAvg = pResps.reduce((s, r) => s + r.confidence, 0) / (pResps.length || 1)
  const dAvg = dResps.reduce((s, r) => s + r.confidence, 0) / (dResps.length || 1)
  const total = pAvg + dAvg || 1
  const pWin = Math.round((pAvg / total) * 100)
  const dWin = 100 - pWin

  const allEvidence = [...new Set(record.responses.flatMap(r => r.evidence_used))]
  const allLegal = [...new Set(record.responses.flatMap(r => r.legal_basis))]
  const winnerIsPlaintiff = record.winner === record.plaintiff

  // Precompute a stable flat index for each response (used for stagger animation delay)
  const respIndexMap = new Map(record.responses.map((r, i) => [r, i]))

  return (
    <div className="min-h-screen bg-[#060e1e]">
      {/* ── Header bar ── */}
      <div className="border-b border-[#1e3a5f] bg-[#060e1e]/95 backdrop-blur sticky top-0 z-20">
        <div className="container flex items-center gap-4 h-14">
          <button
            onClick={() => router.push("/demo")}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Demo
          </button>
          <Separator orientation="vertical" className="h-5 bg-[#1e3a5f]" />
          <p className="text-sm text-white font-medium truncate flex-1">{record.case_title}</p>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs border-[#1e3a5f] bg-[#0d1f3c] text-slate-300 hover:bg-[#1e3a5f]"
              onClick={() => downloadText(record)}
            >
              <Download className="h-3 w-3 mr-1.5" /> TXT
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs border-[#1e3a5f] bg-[#0d1f3c] text-slate-300 hover:bg-[#1e3a5f]"
              onClick={() => downloadJSON(record)}
            >
              <Download className="h-3 w-3 mr-1.5" /> JSON
            </Button>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {/* ── Case header ── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <div className="flex items-start gap-4 mb-4">
            <div className="h-12 w-12 rounded-xl bg-[#1e3a5f] flex items-center justify-center flex-shrink-0">
              <Scale className="h-6 w-6 text-[#c9a84c]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className={`text-xs px-2 py-0.5 rounded-full border ${CASE_TYPE_COLORS[record.case_type] ?? "bg-slate-800 text-slate-400 border-slate-700"}`}>
                  {record.case_type}
                </span>
                <span className="text-xs text-slate-600">·</span>
                <span className="text-xs text-slate-500">{record.jurisdiction}</span>
                <span className="text-xs text-slate-600">·</span>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {new Date(record.created_at).toLocaleString()}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-white">{record.case_title}</h1>
            </div>
          </div>

          {/* Stat row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <StatBadge label="Rounds" value={record.round_count} color="text-[#c9a84c]" />
            <StatBadge label="Agent Responses" value={record.agent_count} color="text-blue-400" />
            <StatBadge label="Evidence Items" value={allEvidence.length} color="text-purple-400" />
            <StatBadge label="Legal Citations" value={allLegal.length} color="text-cyan-400" />
          </div>
        </motion.div>

        {/* ── Main two-column layout ── */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">

          {/* ── Left: Transcript ── */}
          <div className="space-y-6">
            {Array.from(byRound.entries()).map(([key, resps], roundIdx) => {
              const [rndNum, rndType] = key.split("::")
              const icon = ROUND_ICONS[rndType] ?? "⚖️"
              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: roundIdx * 0.06 }}
                >
                  <Card className="border-[#1e3a5f] bg-[#0a1628]">
                    {/* Round header */}
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-[#1e3a5f] flex items-center justify-center text-base">
                          {icon}
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 uppercase tracking-wider">Round {rndNum}</p>
                          <p className="text-base font-semibold text-[#c9a84c]">{rndType.replace(/_/g, " ")}</p>
                        </div>
                        <div className="ml-auto text-xs text-slate-600">{resps.length} response{resps.length !== 1 ? "s" : ""}</div>
                      </div>
                    </CardHeader>

                    <CardContent className="pt-0">
                      {resps.map((resp, i) => (
                        <AgentMessage key={`${key}-${i}`} resp={resp} index={respIndexMap.get(resp) ?? 0} />
                      ))}
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>

          {/* ── Right: Analysis sidebar ── */}
          <div className="space-y-4">

            {/* Verdict card */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
              <Card className="border-amber-700/50 bg-amber-950/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-amber-400 flex items-center gap-2">
                    <Award className="h-4 w-4" /> Verdict
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-center py-2">
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Winner</p>
                    <p className={`text-lg font-bold ${winnerIsPlaintiff ? "text-red-300" : "text-emerald-300"}`}>
                      {record.winner}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {Math.round(record.confidence * 100)}% confidence
                    </p>
                    <Progress value={record.confidence * 100} className="h-1.5 mt-2 bg-[#1e3a5f] [&>div]:bg-amber-500" />
                  </div>

                  <Separator className="bg-amber-700/30" />

                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="rounded-lg border border-red-800/40 bg-red-950/20 p-2.5">
                      <p className="text-xs text-slate-500 mb-0.5">Plaintiff</p>
                      <p className="text-xs font-medium text-red-300 truncate">{record.plaintiff}</p>
                    </div>
                    <div className="rounded-lg border border-emerald-800/40 bg-emerald-950/20 p-2.5">
                      <p className="text-xs text-slate-500 mb-0.5">Defendant</p>
                      <p className="text-xs font-medium text-emerald-300 truncate">{record.defendant}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Win probability */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.18 }}>
              <Card className="border-[#1e3a5f] bg-[#0a1628]">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-white flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-[#c9a84c]" /> Win Probability
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-red-400 font-medium truncate max-w-[140px]">{record.plaintiff}</span>
                      <span className="text-red-400 font-bold tabular-nums">{pWin}%</span>
                    </div>
                    <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} style={{ transformOrigin: "left" }} transition={{ duration: 0.8 }}>
                      <Progress value={pWin} className="h-2.5 bg-[#1e3a5f] [&>div]:bg-red-500" />
                    </motion.div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-emerald-400 font-medium truncate max-w-[140px]">{record.defendant}</span>
                      <span className="text-emerald-400 font-bold tabular-nums">{dWin}%</span>
                    </div>
                    <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} style={{ transformOrigin: "left" }} transition={{ duration: 0.8, delay: 0.1 }}>
                      <Progress value={dWin} className="h-2.5 bg-[#1e3a5f] [&>div]:bg-emerald-500" />
                    </motion.div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Evidence cited */}
            {allEvidence.length > 0 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.24 }}>
                <Card className="border-[#1e3a5f] bg-[#0a1628]">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-white flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-purple-400" /> Evidence Cited
                      <span className="text-xs text-slate-600 font-normal ml-auto">{allEvidence.length} items</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-1.5">
                      {allEvidence.map((e, i) => (
                        <li key={i} className="text-xs text-slate-400 flex items-start gap-1.5">
                          <span className="text-purple-700 mt-0.5 flex-shrink-0">▸</span>
                          <span className="leading-relaxed">{e}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Agents involved */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.3 }}>
              <Card className="border-[#1e3a5f] bg-[#0a1628]">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-white flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-400" /> Agents
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {[...new Set(record.responses.map(r => r.role))].map(role => {
                      const s = agentStyle(role)
                      const roleResps = record.responses.filter(r => r.role === role)
                      const avg = roleResps.reduce((sum, r) => sum + r.confidence, 0) / roleResps.length
                      return (
                        <div key={role} className="flex items-center gap-2.5">
                          <div className={`h-7 w-7 rounded-full ${s.avatar} flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0`}>
                            {s.initials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between text-xs mb-0.5">
                              <span className="text-slate-300 font-medium">{s.name}</span>
                              <span className="text-slate-600 tabular-nums">{Math.round(avg * 100)}%</span>
                            </div>
                            <Progress value={avg * 100} className="h-1 bg-[#1e3a5f]" />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Download card */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.36 }}>
              <Card className="border-[#1e3a5f] bg-[#0a1628]">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-white flex items-center gap-2">
                    <Download className="h-4 w-4 text-[#c9a84c]" /> Download Transcript
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex gap-2">
                  <Button
                    className="flex-1 bg-[#162d4c] hover:bg-[#23496f] text-white border border-[#2a4f7a]"
                    size="sm"
                    onClick={() => downloadText(record)}
                  >
                    <FileText className="h-3.5 w-3.5 mr-1.5" /> .TXT
                  </Button>
                  <Button
                    className="flex-1 bg-[#162d4c] hover:bg-[#23496f] text-white border border-[#2a4f7a]"
                    size="sm"
                    onClick={() => downloadJSON(record)}
                  >
                    <Download className="h-3.5 w-3.5 mr-1.5" /> .JSON
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>

        {/* ── Final Judgment + Settlement ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="mt-6 space-y-4"
        >
          <ExpandableSection
            title="Final Judgment"
            content={`${record.judgment}\n\nWinner: ${record.winner}  (confidence: ${Math.round(record.confidence * 100)}%)`}
            icon={<Gavel className="h-5 w-5 text-amber-400 flex-shrink-0" />}
            borderColor="border-amber-700/60 bg-amber-950/20"
            titleColor="text-amber-400"
            defaultOpen
          />
          {record.settlement && (
            <ExpandableSection
              title="Settlement Proposal"
              content={record.settlement}
              icon={<FileText className="h-5 w-5 text-blue-400 flex-shrink-0" />}
              borderColor="border-blue-700/60 bg-blue-950/20"
              titleColor="text-blue-400"
              defaultOpen
            />
          )}
        </motion.div>
      </div>
    </div>
  )
}
