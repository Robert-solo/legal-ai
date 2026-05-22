"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  GraduationCap,
  FlaskConical,
  UserCheck,
  Briefcase,
  FileSearch,
  Globe,
} from "lucide-react"

const useCases = [
  {
    icon: GraduationCap,
    title: "Moot Court Training",
    description:
      "Law students and moot court teams can use the system to simulate adversarial proceedings, test argument strategies, and receive AI-generated judicial feedback before competitions.",
    tags: ["Education", "Law School", "Simulation"],
    color: "text-blue-400",
    bgColor: "border-blue-700 bg-blue-950/10",
    iconBg: "bg-blue-900/40",
  },
  {
    icon: FlaskConical,
    title: "Legal AI Research",
    description:
      "Researchers studying AI reasoning, legal NLP, or agent-based systems can use this platform as a benchmark and testbed for multi-agent legal reasoning experiments.",
    tags: ["Research", "NLP", "Benchmarking"],
    color: "text-purple-400",
    bgColor: "border-purple-700 bg-purple-950/10",
    iconBg: "bg-purple-900/40",
  },
  {
    icon: UserCheck,
    title: "Lawyer Training",
    description:
      "Junior lawyers and associates can stress-test their arguments against AI opponents, identify weaknesses in their case theory, and sharpen their legal reasoning skills.",
    tags: ["Training", "Professional Dev", "Bar Prep"],
    color: "text-emerald-400",
    bgColor: "border-emerald-700 bg-emerald-950/10",
    iconBg: "bg-emerald-900/40",
  },
  {
    icon: Briefcase,
    title: "Litigation Strategy Advisory",
    description:
      "Law firms can input case details to receive AI-driven analysis of likely judicial outcomes, opponent counterarguments, and settlement probability estimates before going to trial.",
    tags: ["Law Firms", "Strategy", "Analytics"],
    color: "text-amber-400",
    bgColor: "border-amber-700 bg-amber-950/10",
    iconBg: "bg-amber-900/40",
  },
  {
    icon: FileSearch,
    title: "Case Analysis Assistance",
    description:
      "In-house legal teams can quickly analyze incoming disputes, contracts, or regulatory matters with multi-agent AI scrutiny to identify risks and inform business decisions.",
    tags: ["In-house Counsel", "Risk", "Compliance"],
    color: "text-rose-400",
    bgColor: "border-rose-700 bg-rose-950/10",
    iconBg: "bg-rose-900/40",
  },
  {
    icon: Globe,
    title: "Cross-Jurisdiction Comparison",
    description:
      "Legal scholars and international firms can compare how the same dispute would be evaluated under different legal systems, jurisdictions, and cultural legal norms.",
    tags: ["International Law", "Comparative", "Policy"],
    color: "text-teal-400",
    bgColor: "border-teal-700 bg-teal-950/10",
    iconBg: "bg-teal-900/40",
  },
]

export default function UseCasesPage() {
  return (
    <div className="min-h-screen bg-[#060e1e] py-12">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <h1 className="text-3xl font-bold text-white mb-3">Use Cases</h1>
          <p className="text-slate-400 max-w-2xl">
            From law school moot courts to Fortune 500 litigation strategy — the Legal AI Debate System serves a wide range of professional and educational use cases.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {useCases.map((uc, i) => (
            <motion.div
              key={uc.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.1 }}
            >
              <Card className={`h-full border ${uc.bgColor} flex flex-col`}>
                <CardHeader className="pb-3">
                  <div className={`h-10 w-10 rounded-lg ${uc.iconBg} flex items-center justify-center mb-3`}>
                    <uc.icon className={`h-5 w-5 ${uc.color}`} />
                  </div>
                  <CardTitle className="text-base text-white">{uc.title}</CardTitle>
                  <CardDescription className="text-slate-400 text-sm leading-relaxed">
                    {uc.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0 mt-auto">
                  <div className="flex flex-wrap gap-2 mb-4">
                    {uc.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="outline"
                        className="text-xs border-[#1e3a5f] text-slate-400"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className={`w-full border-[#1e3a5f] hover:bg-[#1e3a5f] ${uc.color} hover:text-white transition-colors`}
                  >
                    Learn More
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-16 rounded-2xl border border-[#1e3a5f] bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] p-10 text-center"
        >
          <h2 className="text-2xl font-bold text-white mb-3">Have a Custom Use Case?</h2>
          <p className="text-slate-400 mb-6 max-w-lg mx-auto">
            The Legal AI Debate System is modular and extensible. We support custom legal domain configurations, private knowledge bases, and API integrations.
          </p>
          <Button className="bg-[#c9a84c] hover:bg-[#b8943e] text-black font-semibold px-8">
            Contact Us
          </Button>
        </motion.div>
      </div>
    </div>
  )
}
