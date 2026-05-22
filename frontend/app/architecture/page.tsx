"use client"

import ReactFlow, {
  Node,
  Edge,
  Background,
  BackgroundVariant,
} from "reactflow"
import "reactflow/dist/style.css"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const nodeStyle = (color: string, textColor = "#fff") => ({
  background: color,
  color: textColor,
  border: "1px solid #334d70",
  borderRadius: 8,
  padding: "10px 16px",
  fontSize: 12,
  fontWeight: 600,
  textAlign: "center" as const,
  minWidth: 100,
})

const archNodes: Node[] = [
  { id: "fe", position: { x: 0, y: 160 }, data: { label: "Next.js Frontend" }, style: nodeStyle("#1e3a5f", "#93c5fd") },
  { id: "gw", position: { x: 160, y: 160 }, data: { label: "API Gateway\n(FastAPI)" }, style: { ...nodeStyle("#1e3a5f", "#c9a84c"), whiteSpace: "pre" } },
  { id: "cp", position: { x: 320, y: 80 }, data: { label: "Case Parser" }, style: nodeStyle("#0f2d1f", "#86efac") },
  { id: "ao", position: { x: 320, y: 160 }, data: { label: "Agent\nOrchestrator" }, style: { ...nodeStyle("#1e3a5f"), whiteSpace: "pre" } },
  { id: "mb", position: { x: 480, y: 160 }, data: { label: "Multi-Agent\nDebate Engine" }, style: { ...nodeStyle("#3b0764", "#d8b4fe"), whiteSpace: "pre" } },
  { id: "rag", position: { x: 480, y: 280 }, data: { label: "RAG Legal\nKnowledge Base" }, style: { ...nodeStyle("#2d1f0f", "#fcd34d"), whiteSpace: "pre" } },
  { id: "ev", position: { x: 640, y: 160 }, data: { label: "Evaluation\nModule" }, style: { ...nodeStyle("#1e3a5f"), whiteSpace: "pre" } },
  { id: "rp", position: { x: 800, y: 160 }, data: { label: "Report\nGenerator" }, style: { ...nodeStyle("#0a1628", "#c9a84c"), whiteSpace: "pre", border: "1px solid #c9a84c" } },
]

const archEdges: Edge[] = [
  { id: "fe-gw", source: "fe", target: "gw", style: { stroke: "#334d70" } },
  { id: "gw-cp", source: "gw", target: "cp", style: { stroke: "#334d70" } },
  { id: "gw-ao", source: "gw", target: "ao", style: { stroke: "#334d70" } },
  { id: "ao-mb", source: "ao", target: "mb", style: { stroke: "#334d70" } },
  { id: "mb-rag", source: "mb", target: "rag", style: { stroke: "#334d70" } },
  { id: "mb-ev", source: "mb", target: "ev", style: { stroke: "#334d70" } },
  { id: "ev-rp", source: "ev", target: "rp", style: { stroke: "#c9a84c" } },
]

const techStack = [
  {
    layer: "Frontend",
    color: "border-blue-700 bg-blue-950/20",
    titleColor: "text-blue-400",
    items: ["Next.js 14 (App Router)", "TypeScript", "Tailwind CSS + shadcn/ui", "React Flow", "Framer Motion"],
  },
  {
    layer: "Backend",
    color: "border-emerald-700 bg-emerald-950/20",
    titleColor: "text-emerald-400",
    items: ["FastAPI (Python 3.11)", "LangGraph Orchestration", "Pydantic Schemas", "Uvicorn ASGI"],
  },
  {
    layer: "Model Layer",
    color: "border-purple-700 bg-purple-950/20",
    titleColor: "text-purple-400",
    items: ["OpenAI GPT-4o / GPT-4", "Anthropic Claude", "Local LLM Support", "Function Calling"],
  },
  {
    layer: "Knowledge Base",
    color: "border-amber-700 bg-amber-950/20",
    titleColor: "text-amber-400",
    items: ["Vector Store (Chroma/FAISS)", "Legal Document RAG", "Case Law Index", "Statute Database"],
  },
  {
    layer: "Deployment",
    color: "border-slate-600 bg-slate-900/40",
    titleColor: "text-slate-300",
    items: ["Docker Compose", "Nginx Reverse Proxy", "Environment Configs", "Health Checks"],
  },
]

const components = [
  { name: "Case Parser Agent", desc: "Extracts structured issues, parties, jurisdiction, and relevant legal domains from raw case text." },
  { name: "Issue Extraction Module", desc: "Identifies and categorizes the core legal issues, applicable laws, and dispute dimensions." },
  { name: "Legal Research Module", desc: "Retrieves relevant precedents, statutes, and legal commentary via RAG from the knowledge base." },
  { name: "Plaintiff Agent", desc: "Constructs prosecution arguments with cited evidence and legal basis to support the plaintiff's position." },
  { name: "Defendant Agent", desc: "Builds defense arguments, challenges evidence, and presents counter-narratives for the defendant." },
  { name: "Rebuttal Agent", desc: "Generates rebuttals to each side's strongest arguments across multiple debate rounds." },
  { name: "Negotiation Agent", desc: "Explores settlement pathways and quantifies compromise positions between the parties." },
  { name: "Judge Agent", desc: "Evaluates all arguments, issues a structured judgment, and provides win probability estimates." },
]

export default function ArchitecturePage() {
  return (
    <div className="min-h-screen bg-[#060e1e] py-12">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <h1 className="text-3xl font-bold text-white mb-3">System Architecture</h1>
          <p className="text-slate-400 max-w-2xl">
            A modular, multi-layer architecture designed for scalable legal AI reasoning and real-time agent orchestration.
          </p>
        </motion.div>

        {/* Architecture diagram */}
        <Card className="border-[#1e3a5f] bg-[#0a1628] mb-8">
          <CardHeader>
            <CardTitle className="text-base text-white">Architecture Overview</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div style={{ height: 400 }} className="rounded-b-lg overflow-hidden">
              <ReactFlow
                nodes={archNodes}
                edges={archEdges}
                fitView
                fitViewOptions={{ padding: 0.3 }}
                nodesDraggable={false}
                nodesConnectable={false}
                elementsSelectable={false}
                zoomOnScroll={false}
                panOnDrag={false}
              >
                <Background variant={BackgroundVariant.Dots} color="#1e3a5f" gap={24} />
              </ReactFlow>
            </div>
          </CardContent>
        </Card>

        {/* Components */}
        <div className="mb-10">
          <h2 className="text-xl font-semibold text-white mb-5">Core Components</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {components.map((c, i) => (
              <motion.div
                key={c.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.07 }}
              >
                <Card className="h-full border-[#1e3a5f] bg-[#0a1628] hover:border-[#c9a84c]/30 transition-colors">
                  <CardContent className="pt-4">
                    <p className="text-sm font-semibold text-[#c9a84c] mb-1.5">{c.name}</p>
                    <p className="text-xs text-slate-400 leading-relaxed">{c.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Tech stack */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-5">Technology Stack</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {techStack.map((layer, i) => (
              <motion.div
                key={layer.layer}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className={`rounded-xl border p-4 ${layer.color}`}
              >
                <h3 className={`text-sm font-bold uppercase tracking-wide mb-3 ${layer.titleColor}`}>
                  {layer.layer}
                </h3>
                <ul className="space-y-1.5">
                  {layer.items.map((item) => (
                    <li key={item} className="text-xs text-slate-400 flex items-start gap-1.5">
                      <span className="text-slate-600 mt-0.5">▸</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
