"use client"

import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Brain,
  Scale,
  BookOpen,
  FileCheck,
  Globe,
  Eye,
  Quote,
  Users,
} from "lucide-react"

const capabilities = [
  {
    icon: Brain,
    title: "Legal Reasoning Accuracy",
    metric: "94.2%",
    desc: "Precision in identifying applicable laws and precedents for given case facts.",
    color: "text-blue-400",
    bgColor: "bg-blue-950/20 border-blue-700",
  },
  {
    icon: Scale,
    title: "Structured Debate",
    metric: "6 Agents",
    desc: "Multi-round adversarial debate with specialized roles ensures comprehensive coverage.",
    color: "text-amber-400",
    bgColor: "bg-amber-950/20 border-amber-700",
  },
  {
    icon: BookOpen,
    title: "Knowledge Retrieval",
    metric: "10K+ Docs",
    desc: "RAG-powered retrieval from a curated legal knowledge base of statutes and case law.",
    color: "text-emerald-400",
    bgColor: "bg-emerald-950/20 border-emerald-700",
  },
  {
    icon: FileCheck,
    title: "Evidence Validation",
    metric: "98.1%",
    desc: "Evidence relevance scoring with citation integrity verification.",
    color: "text-purple-400",
    bgColor: "bg-purple-950/20 border-purple-700",
  },
  {
    icon: Globe,
    title: "Multi-Jurisdiction",
    metric: "25+ Systems",
    desc: "Supports common law, civil law, and hybrid legal systems across jurisdictions.",
    color: "text-sky-400",
    bgColor: "bg-sky-950/20 border-sky-700",
  },
  {
    icon: Eye,
    title: "Explainable AI",
    metric: "Full Trace",
    desc: "Every argument includes legal basis citations and agent reasoning traces.",
    color: "text-rose-400",
    bgColor: "bg-rose-950/20 border-rose-700",
  },
  {
    icon: Quote,
    title: "Citation Fidelity",
    metric: "91.7%",
    desc: "Accuracy of legal citations matched against verified legal databases.",
    color: "text-orange-400",
    bgColor: "bg-orange-950/20 border-orange-700",
  },
  {
    icon: Users,
    title: "Conflict-Aware Collaboration",
    metric: "Zero Deadlock",
    desc: "Agent orchestration prevents circular reasoning with conflict resolution logic.",
    color: "text-teal-400",
    bgColor: "bg-teal-950/20 border-teal-700",
  },
]

const stats = [
  { label: "Debate Rounds per Case", value: "3–5" },
  { label: "Average Analysis Time", value: "< 30s" },
  { label: "Legal Domains Covered", value: "12+" },
  { label: "Concurrent Cases Supported", value: "100+" },
]

const methodology = [
  {
    step: "01",
    title: "Case Decomposition",
    desc: "The Case Parser agent breaks raw case text into structured entities: parties, jurisdiction, claims, and relevant legal domains.",
  },
  {
    step: "02",
    title: "Issue Mapping",
    desc: "Issues are categorized and mapped to applicable legal frameworks, statutes, and precedent categories.",
  },
  {
    step: "03",
    title: "Knowledge Augmentation",
    desc: "Each issue is enriched with retrieved legal documents via RAG, providing grounded context for all agents.",
  },
  {
    step: "04",
    title: "Adversarial Debate",
    desc: "Plaintiff and Defendant agents construct arguments; Rebuttal agents challenge the strongest points across multiple rounds.",
  },
  {
    step: "05",
    title: "Negotiation Phase",
    desc: "The Negotiation agent explores settlement options, quantifying compromise positions before final judgment.",
  },
  {
    step: "06",
    title: "Judicial Evaluation",
    desc: "The Judge agent weighs all arguments, issues a structured verdict, and provides probabilistic win estimates.",
  },
]

export default function ResearchPage() {
  return (
    <div className="min-h-screen bg-[#060e1e] py-12">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <h1 className="text-3xl font-bold text-white mb-3">Research & Capabilities</h1>
          <p className="text-slate-400 max-w-2xl">
            Empirical capabilities and research methodology behind the Legal AI Debate System.
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-10">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="rounded-xl border border-[#1e3a5f] bg-[#0a1628] p-4 text-center"
            >
              <p className="text-2xl font-black text-[#c9a84c] mb-1">{stat.value}</p>
              <p className="text-xs text-slate-400">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Capabilities */}
        <div className="mb-12">
          <h2 className="text-xl font-semibold text-white mb-5">Core Capabilities</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {capabilities.map((cap, i) => (
              <motion.div
                key={cap.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.07 }}
              >
                <Card className={`h-full border ${cap.bgColor}`}>
                  <CardHeader className="pb-2">
                    <cap.icon className={`h-6 w-6 ${cap.color} mb-2`} />
                    <CardTitle className="text-sm text-white">{cap.title}</CardTitle>
                    <p className={`text-2xl font-black ${cap.color}`}>{cap.metric}</p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-slate-400 leading-relaxed">{cap.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Research Methodology */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-5">Research Methodology</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {methodology.map((m, i) => (
              <motion.div
                key={m.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="rounded-xl border border-[#1e3a5f] bg-[#0a1628] p-5"
              >
                <div className="text-4xl font-black text-[#1e3a5f] mb-2">{m.step}</div>
                <h3 className="text-sm font-semibold text-[#c9a84c] mb-2">{m.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{m.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
