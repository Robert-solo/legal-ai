"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { getLLMConfig, getProviderModels, setLLMConfig, type LLMConfig } from "@/lib/api"
import { Settings, CheckCircle, AlertCircle, Loader2, Eye, EyeOff, RefreshCw } from "lucide-react"

const PROVIDER_LABELS: Record<string, string> = {
  mock:      "Mock (Built-in)",
  openai:    "OpenAI",
  anthropic: "Anthropic Claude",
  qwen:      "Qwen (DashScope)",
  codexzh:   "CodexZH",
  local:     "Local OpenAI-Compatible",
  custom:    "Custom OpenAI-Compatible",
}

const PROVIDER_COLORS: Record<string, string> = {
  mock:      "bg-slate-700 text-slate-300 border-slate-600",
  openai:    "bg-emerald-900/50 text-emerald-300 border-emerald-700",
  anthropic: "bg-orange-900/50 text-orange-300 border-orange-700",
  qwen:      "bg-blue-900/50 text-blue-300 border-blue-700",
  codexzh:   "bg-cyan-900/50 text-cyan-300 border-cyan-700",
  local:     "bg-violet-900/50 text-violet-300 border-violet-700",
  custom:    "bg-zinc-800 text-zinc-300 border-zinc-600",
}

const KEY_PLACEHOLDERS: Record<string, string> = {
  openai:    "sk-proj-...",
  anthropic: "sk-ant-...",
  qwen:      "sk-...",
  codexzh:   "sk-...",
  local:     "(optional for local servers)",
  custom:    "sk-... or local placeholder",
  mock:      "(not required)",
}

const DEFAULT_BASE_URLS: Record<string, string> = {
  openai: "",
  codexzh: "https://api.codexzh.com/v1",
  local: "http://192.168.31.176:19527/v1",
  custom: "",
}

const OPENAI_COMPATIBLE_PROVIDERS = new Set(["openai", "codexzh", "local", "custom"])

export function ProviderSettings() {
  const [config, setConfig] = useState<LLMConfig | null>(null)
  const [provider, setProvider] = useState("mock")
  const [model, setModel] = useState("")
  const [baseUrl, setBaseUrl] = useState("")
  const [apiType, setApiType] = useState("openai-chat")
  const [apiKey, setApiKey] = useState("")
  const [models, setModels] = useState<string[]>([])
  const [loadingModels, setLoadingModels] = useState(false)
  const [jsonConfig, setJsonConfig] = useState("")
  const [showKey, setShowKey] = useState(false)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle")
  const [errorMsg, setErrorMsg] = useState("")

  useEffect(() => {
    getLLMConfig()
      .then((cfg) => {
        setConfig(cfg)
        setProvider(cfg.provider)
        setModel(cfg.model)
        setModels(cfg.available_models ?? [])
        setBaseUrl(cfg.base_url ?? DEFAULT_BASE_URLS[cfg.provider] ?? "")
        setApiType(cfg.api_type ?? "openai-chat")
      })
      .catch(() => {/* backend may not be up yet */})
  }, [])

  const isOpenAICompatible = OPENAI_COMPATIBLE_PROVIDERS.has(provider) || (!!baseUrl && !["mock", "anthropic", "qwen"].includes(provider))

  const handleProviderChange = (p: string) => {
    setProvider(p)
    setModel("")
    setModels([])
    setBaseUrl(DEFAULT_BASE_URLS[p] ?? "")
    setApiType(OPENAI_COMPATIBLE_PROVIDERS.has(p) ? "openai-chat" : "")
    setApiKey("")
    setStatus("idle")
  }

  const handleSave = async () => {
    setSaving(true)
    setStatus("idle")
    try {
      const updated = await setLLMConfig({ provider, api_key: apiKey, model, base_url: baseUrl, api_type: apiType })
      setConfig(updated)
      setModel(updated.model)
      setModels(updated.available_models ?? [])
      setBaseUrl(updated.base_url ?? "")
      setApiType(updated.api_type ?? "openai-chat")
      setApiKey("")          // clear plain-text key after save
      setStatus("saved")
      setTimeout(() => setStatus("idle"), 3000)
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Failed to update config")
      setStatus("error")
    } finally {
      setSaving(false)
    }
  }

  const handleFetchModels = async () => {
    setLoadingModels(true)
    setStatus("idle")
    try {
      const result = await getProviderModels({ provider, api_key: apiKey, model, base_url: baseUrl, api_type: apiType })
      setModels(result.models)
      if (result.models.length > 0 && (!model || !result.models.includes(model))) {
        setModel(result.models[0])
      }
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Failed to fetch models")
      setStatus("error")
    } finally {
      setLoadingModels(false)
    }
  }

  const handleApplyJson = async () => {
    setSaving(true)
    setStatus("idle")
    try {
      const parsed = JSON.parse(jsonConfig)
      const updated = await setLLMConfig({
        provider,
        api_key: "",
        model,
        base_url: baseUrl,
        api_type: apiType,
        config_json: parsed,
      })
      setConfig(updated)
      setProvider(updated.provider)
      setModel(updated.model)
      setModels(updated.available_models ?? [])
      setBaseUrl(updated.base_url ?? "")
      setApiType(updated.api_type ?? "openai-chat")
      setApiKey("")
      setStatus("saved")
      setTimeout(() => setStatus("idle"), 3000)
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Invalid JSON config")
      setStatus("error")
    } finally {
      setSaving(false)
    }
  }

  const isDirty =
    provider !== (config?.provider ?? "mock") ||
    model !== (config?.model ?? "") ||
    baseUrl !== (config?.base_url ?? DEFAULT_BASE_URLS[config?.provider ?? "mock"] ?? "") ||
    apiType !== (config?.api_type ?? "openai-chat") ||
    apiKey !== ""

  const requiresBaseUrl = isOpenAICompatible && provider !== "openai"

  return (
    <Card className="border-[#1e3a5f] bg-[#0a1628]">
      <CardHeader className="pb-3">
        <CardTitle className="text-base text-white flex items-center gap-2">
          <Settings className="h-4 w-4 text-[#c9a84c]" />
          Model Configuration
          {config && (
            <span className={`ml-auto text-xs px-2 py-0.5 rounded-full border ${PROVIDER_COLORS[config.provider] ?? PROVIDER_COLORS.mock}`}>
              {PROVIDER_LABELS[config.provider] ?? config.provider}
            </span>
          )}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Provider selector */}
        <div>
          <label className="text-xs text-slate-400 mb-1 block">Provider</label>
          <Select value={provider} onValueChange={handleProviderChange}>
            <SelectTrigger className="bg-[#0d1f3c] border-[#1e3a5f] text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-[#0d1f3c] border-[#1e3a5f]">
              {Object.entries(PROVIDER_LABELS).map(([val, label]) => (
                <SelectItem key={val} value={val}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Model name — hidden for mock */}
        {provider !== "mock" && (
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className="text-xs text-slate-400 block">Model</label>
              {isOpenAICompatible && (
                <button
                  type="button"
                  onClick={handleFetchModels}
                  disabled={loadingModels || !baseUrl}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${loadingModels ? "animate-spin" : ""}`} />
                  Fetch Models
                </button>
              )}
            </div>
            <Input
              className="bg-[#0d1f3c] border-[#1e3a5f] text-white placeholder:text-slate-600"
              placeholder={loadingModels ? "Fetching models..." : models[0] ?? "Enter model name"}
              value={model}
              onChange={(e) => { setModel(e.target.value); setStatus("idle") }}
              list="provider-models"
            />
            <datalist id="provider-models">
              {models.map((m) => <option key={m} value={m} />)}
            </datalist>
            {models.length > 0 && (
              <p className="mt-1 text-[11px] leading-4 text-slate-500">
                Loaded {models.length} models from the provider.
              </p>
            )}
          </div>
        )}

        {/* Base URL — for OpenAI-compatible providers */}
        {isOpenAICompatible && (
          <div>
            <label className="text-xs text-slate-400 mb-1 block">API Base URL</label>
            <Input
              className="bg-[#0d1f3c] border-[#1e3a5f] text-white placeholder:text-slate-600"
              placeholder={provider === "openai" ? "Default OpenAI endpoint" : "https://host/v1"}
              value={baseUrl}
              onChange={(e) => { setBaseUrl(e.target.value); setStatus("idle") }}
              autoComplete="off"
            />
            {requiresBaseUrl && (
              <p className="mt-1 text-[11px] leading-4 text-slate-500">
                Use the API root, for example /v1. If you enter /v1/models, the backend will normalize it.
              </p>
            )}
          </div>
        )}

        {isOpenAICompatible && (
          <div>
            <label className="text-xs text-slate-400 mb-1 block">API Mode</label>
            <Select value={apiType} onValueChange={(value) => { setApiType(value); setStatus("idle") }}>
              <SelectTrigger className="bg-[#0d1f3c] border-[#1e3a5f] text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#0d1f3c] border-[#1e3a5f]">
                <SelectItem value="openai-chat">OpenAI Chat Completions</SelectItem>
                <SelectItem value="openai-responses">OpenAI Responses</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* API Key — hidden for mock */}
        {provider !== "mock" && (
          <div>
            <label className="text-xs text-slate-400 mb-1 block">
              API Key
              {config?.api_key_masked && config.provider === provider && (
                <span className="ml-2 font-mono text-slate-500">{config.api_key_masked}</span>
              )}
            </label>
            <div className="relative">
              <Input
                type={showKey ? "text" : "password"}
                className="bg-[#0d1f3c] border-[#1e3a5f] text-white placeholder:text-slate-600 pr-10"
                placeholder={config?.api_key_masked && config.provider === provider
                  ? "Leave blank to keep existing key"
                  : KEY_PLACEHOLDERS[provider] ?? ""}
                value={apiKey}
                onChange={(e) => { setApiKey(e.target.value); setStatus("idle") }}
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        )}

        <Separator className="bg-[#1e3a5f]" />

        <div>
          <label className="text-xs text-slate-400 mb-1 block">JSON Configuration</label>
          <Textarea
            className="min-h-32 bg-[#0d1f3c] border-[#1e3a5f] text-xs font-mono text-white placeholder:text-slate-600"
            placeholder='{"providers":{"codexzh":{"baseUrl":"https://api.codexzh.com/v1","apiKey":"sk-...","api":"openai-responses","models":[{"id":"gpt-5.4","name":"gpt-5.4"}]}},"primary":"gpt-5.4"}'
            value={jsonConfig}
            onChange={(e) => { setJsonConfig(e.target.value); setStatus("idle") }}
          />
          <Button
            className="mt-2 w-full bg-[#162d4c] hover:bg-[#23496f] text-white border border-[#2a4f7a]"
            onClick={handleApplyJson}
            disabled={saving || !jsonConfig.trim()}
            size="sm"
          >
            {saving
              ? <><Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />Applying JSON…</>
              : "Apply JSON Configuration"
            }
          </Button>
        </div>

        <Separator className="bg-[#1e3a5f]" />

        {/* Status feedback */}
        {status === "saved" && (
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <CheckCircle className="h-3.5 w-3.5" /> Configuration saved
          </div>
        )}
        {status === "error" && (
          <div className="flex items-start gap-2 text-xs text-red-400">
            <AlertCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <Button
          className="w-full bg-[#1e3a5f] hover:bg-[#2a4f7a] text-white border border-[#2a4f7a]"
          onClick={handleSave}
          disabled={saving || !isDirty || (provider !== "mock" && !model)}
          size="sm"
        >
          {saving
            ? <><Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />Saving…</>
            : "Apply Configuration"
          }
        </Button>

        {provider === "mock" && (
          <p className="text-xs text-slate-500 text-center">
            Mock mode uses built-in legal arguments — no API key required.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
