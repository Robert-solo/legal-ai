const ENV_API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001"

function getAPIBaseUrl(): string {
  if (typeof window === "undefined") return ENV_API_BASE_URL

  const pageHost = window.location.hostname
  const isLocalPage = pageHost === "localhost" || pageHost === "127.0.0.1" || pageHost === "::1"

  try {
    const configured = new URL(ENV_API_BASE_URL)
    const configuredIsLocal =
      configured.hostname === "localhost" ||
      configured.hostname === "127.0.0.1" ||
      configured.hostname === "::1"

    if (configuredIsLocal && !isLocalPage) {
      if (window.location.protocol === "https:") {
        return ""
      }
      return `${window.location.protocol}//${pageHost}:8001`
    }
    return configured.toString().replace(/\/$/, "")
  } catch {
    return `${window.location.protocol}//${pageHost}:8001`
  }
}

export interface CaseInput {
  case_title?: string
  case_description: string
  case_type: "CIVIL" | "CRIMINAL" | "COMMERCIAL" | "FAMILY"
  jurisdiction: string
  plaintiff_name: string
  defendant_name: string
}

export interface AgentResponse {
  role: string
  position: string
  argument: string
  legal_basis: string[]
  evidence_used: string[]
  counter_argument: string | null
  confidence: number
  round_number: number
  timestamp: string
}

export interface DebateRound {
  round_number: number
  round_type: string
  responses: AgentResponse[]
  summary: string
}

export interface DebateResult {
  case_id: string
  case_input: CaseInput
  rounds: DebateRound[]
  final_judgment: string
  settlement_proposed: string | null
  winner_prediction: string
  confidence_score: number
  created_at: string
}

export interface StartDebateResponse {
  case_id: string
  status: string
  message: string
}

export interface SampleCase {
  title: string
  description: string
  case_type: string
  jurisdiction: string
  plaintiff_name: string
  defendant_name: string
}

// ── SSE stream event types ────────────────────────────────────────────────────

export type StreamEvent =
  | ({ type: "agent_response"; round: number; round_type: string } & AgentResponse)
  | { type: "round_complete"; round: number; summary: string }
  | { type: "debate_complete"; case_id: string; winner: string; confidence: number; judgment: string; settlement: string | null }
  | { type: "error"; message: string }

// ── helpers ───────────────────────────────────────────────────────────────────

async function fetchAPI<T>(path: string, options?: RequestInit): Promise<T> {
  const apiUrl = `${getAPIBaseUrl()}${path}`
  let res: Response
  try {
    res = await fetch(apiUrl, {
      headers: { "Content-Type": "application/json" },
      ...options,
    })
  } catch (error) {
    throw new Error(`Failed to connect to backend at ${apiUrl}. Make sure FastAPI is running and reachable.`)
  }
  if (!res.ok) {
    const error = await res.text()
    throw new Error(error || `API error: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export interface LLMConfig {
  provider: string
  model: string
  base_url: string
  api_type: string
  api_key_masked: string
  available_models: string[]
}

export interface LLMConfigRequest {
  provider: string
  api_key: string
  model: string
  base_url: string
  api_type?: string
  config_json?: Record<string, unknown>
}

export interface LLMModelsResponse {
  models: string[]
}

// ── standard endpoints ────────────────────────────────────────────────────────

export async function runDebate(input: CaseInput): Promise<DebateResult> {
  const body = { case_title: input.case_title || input.case_description.slice(0, 60), ...input }
  return fetchAPI<DebateResult>("/api/debate/run", {
    method: "POST",
    body: JSON.stringify(body),
  })
}

export async function getDebate(caseId: string): Promise<DebateResult> {
  return fetchAPI<DebateResult>(`/api/debate/${caseId}`)
}

export async function getSampleCases(): Promise<SampleCase[]> {
  return fetchAPI<SampleCase[]>("/api/sample-cases")
}

export async function getLLMConfig(): Promise<LLMConfig> {
  return fetchAPI<LLMConfig>("/api/config")
}

export async function setLLMConfig(req: LLMConfigRequest): Promise<LLMConfig> {
  return fetchAPI<LLMConfig>("/api/config", {
    method: "POST",
    body: JSON.stringify(req),
  })
}

export async function getProviderModels(req: LLMConfigRequest): Promise<LLMModelsResponse> {
  return fetchAPI<LLMModelsResponse>("/api/config/models", {
    method: "POST",
    body: JSON.stringify(req),
  })
}

// ── streaming ─────────────────────────────────────────────────────────────────
// Calls POST /api/debate/stream and yields parsed StreamEvent objects via an
// async generator. The caller gets real-time updates as each agent responds.

export async function* streamDebate(input: CaseInput): AsyncGenerator<StreamEvent> {
  const body = { case_title: input.case_title || input.case_description.slice(0, 60), ...input }
  const res = await fetch(`${getAPIBaseUrl()}/api/debate/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok || !res.body) throw new Error(`Stream error: ${res.status}`)

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split("\n")
    buffer = lines.pop() ?? ""
    for (const line of lines) {
      if (line.startsWith("data: ")) {
        try {
          yield JSON.parse(line.slice(6)) as StreamEvent
        } catch {
          // skip malformed line
        }
      }
    }
  }
}
