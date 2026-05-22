"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  Scale,
  Brain,
  FileText,
  Gavel,
  Handshake,
  Search,
  ArrowRight,
  Users,
  ChevronRight,
} from "lucide-react"

const features = [
  {
    icon: Brain,
    title: "Multi-Agent Legal Reasoning",
    description: "Six specialized AI agents collaborate to analyze cases from every legal angle.",
  },
  {
    icon: Scale,
    title: "Debate-Driven Intelligence",
    description: "Structured adversarial debate between plaintiff, defendant, and neutral agents.",
  },
  {
    icon: FileText,
    title: "Evidence-Aware Argumentation",
    description: "Each agent builds arguments grounded in cited evidence and legal precedents.",
  },
  {
    icon: Gavel,
    title: "Judge-in-the-Loop Evaluation",
    description: "A dedicated judge agent evaluates all arguments and renders a structured verdict.",
  },
  {
    icon: Handshake,
    title: "Negotiation & Settlement",
    description: "Specialized negotiation agents explore settlement options before final judgment.",
  },
  {
    icon: Search,
    title: "Structured Legal Analysis",
    description: "Comprehensive issue extraction, research, and evidence validation pipelines.",
  },
]

const steps = [
  {
    number: "01",
    icon: FileText,
    title: "Input Case",
    description: "Provide case details including parties, jurisdiction, and case description.",
  },
  {
    number: "02",
    icon: Users,
    title: "Multi-Agent Debate",
    description: "Six AI agents debate the case across multiple structured rounds.",
  },
  {
    number: "03",
    icon: Gavel,
    title: "Judicial Summary",
    description: "Receive a structured judgment with win probabilities and recommendations.",
  },
]

const agents = [
  { name: "Case Parser", role: "Issue Extraction", color: "bg-blue-600", abbr: "CP" },
  { name: "Plaintiff Agent", role: "Prosecution Counsel", color: "bg-red-600", abbr: "PA" },
  { name: "Defendant Agent", role: "Defense Counsel", color: "bg-emerald-600", abbr: "DA" },
  { name: "Rebuttal Agent", role: "Counter-Argument Specialist", color: "bg-purple-600", abbr: "RA" },
  { name: "Negotiation Agent", role: "Settlement Mediator", color: "bg-amber-600", abbr: "NA" },
  { name: "Judge Agent", role: "Judicial Evaluator", color: "bg-slate-600", abbr: "JA" },
]

function AgentDiagram() {
  return (
    <div className="relative h-64 flex items-center justify-center">
      <motion.div
        className="absolute w-24 h-24 rounded-full bg-red-900/40 border-2 border-red-500 flex flex-col items-center justify-center text-center"
        style={{ left: "5%", top: "50%", transform: "translateY(-50%)" }}
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="text-xs font-bold text-red-400">Plaintiff</span>
        <span className="text-2xl">⚔️</span>
      </motion.div>

      <motion.div
        className="absolute w-28 h-28 rounded-full bg-amber-900/40 border-2 border-amber-500 flex flex-col items-center justify-center text-center z-10"
        style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="text-xs font-bold text-amber-400">Judge</span>
        <span className="text-3xl">⚖️</span>
      </motion.div>

      <motion.div
        className="absolute w-24 h-24 rounded-full bg-emerald-900/40 border-2 border-emerald-500 flex flex-col items-center justify-center text-center"
        style={{ right: "5%", top: "50%", transform: "translateY(-50%)" }}
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      >
        <span className="text-xs font-bold text-emerald-400">Defendant</span>
        <span className="text-2xl">🛡️</span>
      </motion.div>

      <motion.svg
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <motion.line
          x1="22%" y1="50%" x2="46%" y2="50%"
          stroke="#c9a84c" strokeWidth="1.5" strokeDasharray="6 4"
          animate={{ strokeDashoffset: [0, -20] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        />
        <motion.line
          x1="78%" y1="50%" x2="54%" y2="50%"
          stroke="#c9a84c" strokeWidth="1.5" strokeDasharray="6 4"
          animate={{ strokeDashoffset: [0, -20] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear", delay: 0.5 }}
        />
      </motion.svg>
    </div>
  )
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#060e1e]">
      {/* Hero */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a1628] via-[#0d1f3c] to-[#060e1e]" />
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: "radial-gradient(circle at 25% 25%, #1e3a5f 0%, transparent 50%), radial-gradient(circle at 75% 75%, #c9a84c22 0%, transparent 50%)"
          }}
        />
        <div className="container relative z-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#c9a84c]/30 bg-[#c9a84c]/10 px-4 py-1.5 text-xs text-[#c9a84c] mb-6">
                <span className="h-1.5 w-1.5 rounded-full bg-[#c9a84c] animate-pulse" />
                Multi-Agent AI System
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl mb-6">
                Legal AI{" "}
                <span className="text-[#c9a84c]">Debate</span>{" "}
                System
              </h1>
              <p className="text-lg text-slate-400 leading-relaxed mb-8 max-w-lg">
                A Multi-Agent Legal Reasoning and Negotiation Platform. Six specialized AI agents debate your case, analyze evidence, and deliver structured judicial summaries.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button asChild size="lg" className="bg-[#c9a84c] hover:bg-[#b8943e] text-black font-semibold">
                  <Link href="/demo">
                    Try Demo <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-[#1e3a5f] text-slate-300 hover:bg-[#1e3a5f] hover:text-white">
                  <Link href="/architecture">View Architecture</Link>
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="rounded-2xl border border-[#1e3a5f] bg-[#0a1628]/80 p-6"
            >
              <p className="text-center text-xs text-slate-500 mb-2 uppercase tracking-wider">
                Live Agent Interaction
              </p>
              <AgentDiagram />
              <p className="text-center text-xs text-[#c9a84c] mt-2">
                Adversarial multi-agent debate in real time
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-[#080f1e]">
        <div className="container">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-white mb-4">Core Capabilities</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              An end-to-end legal AI platform designed for rigorous, evidence-based case analysis.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <Card className="h-full border-[#1e3a5f] bg-[#0a1628] hover:border-[#c9a84c]/40 transition-colors">
                  <CardHeader>
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3a5f]">
                      <feature.icon className="h-5 w-5 text-[#c9a84c]" />
                    </div>
                    <CardTitle className="text-base text-white">{feature.title}</CardTitle>
                    <CardDescription className="text-slate-400">{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-[#060e1e]">
        <div className="container">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-white mb-4">How It Works</h2>
            <p className="text-slate-400">Three simple steps to a complete legal analysis.</p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {steps.map((step, i) => (
              <motion.div
                key={step.number}
                className="relative flex flex-col items-center text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
              >
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#c9a84c] bg-[#0a1628]">
                  <step.icon className="h-7 w-7 text-[#c9a84c]" />
                </div>
                <div className="text-4xl font-black text-[#1e3a5f] mb-2">{step.number}</div>
                <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-sm text-slate-400">{step.description}</p>
                {i < steps.length - 1 && (
                  <ChevronRight className="absolute top-6 -right-4 h-8 w-8 text-[#1e3a5f] hidden md:block" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Agent roles */}
      <section className="py-20 bg-[#080f1e]">
        <div className="container">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-white mb-4">Meet the Agents</h2>
            <p className="text-slate-400">Six specialized AI agents, each with a distinct legal role.</p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {agents.map((agent, i) => (
              <motion.div
                key={agent.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="flex flex-col items-center rounded-xl border border-[#1e3a5f] bg-[#0a1628] p-4 text-center hover:border-[#c9a84c]/40 transition-colors"
              >
                <div className={`h-12 w-12 rounded-full ${agent.color} flex items-center justify-center text-white font-bold text-sm mb-3`}>
                  {agent.abbr}
                </div>
                <p className="text-xs font-semibold text-white mb-1">{agent.name}</p>
                <p className="text-xs text-slate-500">{agent.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-[#0a1628] to-[#0d1f3c]">
        <div className="container text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold text-white mb-4">Ready to Analyze Your Case?</h2>
            <p className="text-slate-400 mb-8 max-w-xl mx-auto">
              Run a full multi-agent debate and receive a comprehensive legal analysis in seconds.
            </p>
            <Button asChild size="lg" className="bg-[#c9a84c] hover:bg-[#b8943e] text-black font-semibold px-8">
              <Link href="/demo">
                Start Debating Now <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
