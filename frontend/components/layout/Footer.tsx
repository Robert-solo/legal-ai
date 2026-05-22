import Link from "next/link"

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/demo", label: "Demo" },
  { href: "/architecture", label: "Architecture" },
  { href: "/research", label: "Research" },
  { href: "/use-cases", label: "Use Cases" },
]

export default function Footer() {
  return (
    <footer className="border-t border-[#1e3a5f] bg-[#060e1e]">
      <div className="container py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">⚖️</span>
              <span className="text-lg font-bold text-white">Legal AI</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              A Multi-Agent Legal Reasoning and Negotiation Platform powered by cutting-edge AI technology.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#c9a84c] uppercase tracking-wider mb-3">
              Navigation
            </h3>
            <ul className="space-y-2">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#c9a84c] uppercase tracking-wider mb-3">
              Technology
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Powered by Multi-Agent AI with advanced legal reasoning, debate simulation, and judicial evaluation systems.
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-[#1e3a5f] pt-6 flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
          <p className="text-xs text-slate-500">
            © 2024 Legal AI Debate System. All rights reserved.
          </p>
          <p className="text-xs text-slate-500">
            Powered by Multi-Agent AI
          </p>
        </div>
      </div>
    </footer>
  )
}
