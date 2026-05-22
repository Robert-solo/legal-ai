from __future__ import annotations

import os
from dataclasses import dataclass, field
from typing import Any

import httpx


PROVIDER_MODELS: dict[str, list[str]] = {
    "mock":      [],
    "openai":    ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"],
    "anthropic": ["claude-opus-4-7", "claude-sonnet-4-6", "claude-haiku-4-5-20251001"],
    "qwen":      ["qwen-max", "qwen-plus", "qwen-turbo", "qwen-long"],
    "codexzh":   [],
    "local":     [],
    "custom":    [],
}

DEFAULT_MODELS: dict[str, str] = {
    "mock":      "",
    "openai":    "gpt-4o",
    "anthropic": "claude-sonnet-4-6",
    "qwen":      "qwen-max",
    "codexzh":   "",
    "local":     "",
    "custom":    "",
}

OPENAI_COMPATIBLE_PROVIDERS = {"openai", "codexzh", "local", "custom"}

DEFAULT_BASE_URLS: dict[str, str] = {
    "openai":  os.getenv("OPENAI_BASE_URL", ""),
    "codexzh": os.getenv("CODEXZH_BASE_URL", "https://api.codexzh.com/v1"),
    "local":   os.getenv("LOCAL_OPENAI_BASE_URL", "http://192.168.31.176:19527/v1"),
    "custom":  os.getenv("CUSTOM_OPENAI_BASE_URL", ""),
}


def normalize_base_url(base_url: str) -> str:
    normalized = base_url.strip().rstrip("/")
    if normalized.endswith("/models"):
        normalized = normalized[: -len("/models")]
    return normalized


def default_api_key(provider: str) -> str:
    env_names = {
        "openai": ("OPENAI_API_KEY",),
        "codexzh": ("CODEXZH_API_KEY", "OPENAI_API_KEY"),
        "local": ("LOCAL_OPENAI_API_KEY",),
        "custom": ("CUSTOM_OPENAI_API_KEY", "OPENAI_API_KEY"),
        "anthropic": ("ANTHROPIC_API_KEY",),
        "qwen": ("DASHSCOPE_API_KEY",),
    }.get(provider, ())
    for env_name in env_names:
        value = os.getenv(env_name)
        if value:
            return value
    return ""


@dataclass
class ModelConfig:
    provider: str = field(default_factory=lambda: os.getenv("LLM_PROVIDER", "mock").lower())
    api_key: str  = ""
    model: str = ""
    base_url: str = ""
    api_type: str = "openai-chat"

    def __post_init__(self) -> None:
        self.provider = self.provider.lower()
        if not self.api_key:
            self.api_key = default_api_key(self.provider)
        if not self.model:
            model_env = os.getenv(f"{self.provider.upper()}_MODEL", "")
            self.model = model_env or DEFAULT_MODELS.get(self.provider, "")
        self.base_url = normalize_base_url(
            self.base_url or os.getenv("LLM_BASE_URL", "") or DEFAULT_BASE_URLS.get(self.provider, "")
        )

    @property
    def masked_key(self) -> str:
        if not self.api_key:
            return ""
        if len(self.api_key) <= 8:
            return "••••••••"
        return self.api_key[:4] + "••••••••" + self.api_key[-4:]


# Global singleton — imported and mutated by main.py config endpoints
_config = ModelConfig()


def get_config() -> ModelConfig:
    return _config


def fetch_openai_compatible_models(base_url: str, api_key: str = "") -> list[str]:
    normalized_base_url = normalize_base_url(base_url)
    if not normalized_base_url:
        return []

    headers = {"Accept": "application/json"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"

    with httpx.Client(timeout=15.0) as client:
        response = client.get(f"{normalized_base_url}/models", headers=headers)
        response.raise_for_status()
        payload = response.json()

    models = payload.get("data", [])
    if not isinstance(models, list):
        return []

    model_ids: list[str] = []
    for model in models:
        if isinstance(model, dict):
            model_id = str(model.get("id") or model.get("name") or "").strip()
        else:
            model_id = str(model).strip()
        if model_id:
            model_ids.append(model_id)
    return model_ids


def refresh_provider_models(provider: str, base_url: str, api_key: str = "") -> list[str]:
    global PROVIDER_MODELS
    provider = provider.lower()
    models = fetch_openai_compatible_models(base_url=base_url, api_key=api_key)
    PROVIDER_MODELS[provider] = models
    return models


def _model_ids(provider_config: dict[str, Any]) -> list[str]:
    models = provider_config.get("models", [])
    if not isinstance(models, list):
        return []
    ids: list[str] = []
    for model_config in models:
        if not isinstance(model_config, dict):
            continue
        model_id = str(model_config.get("id") or model_config.get("name") or "").strip()
        if model_id:
            ids.append(model_id)
    return ids


def _find_provider_for_model(config_json: dict[str, Any], model_name: str) -> tuple[str, dict[str, Any], dict[str, Any] | None]:
    providers = config_json.get("providers", {})
    if not isinstance(providers, dict):
        raise ValueError("JSON config must include a providers object.")

    for provider_name, provider_config in providers.items():
        if not isinstance(provider_config, dict):
            continue
        for model_config in provider_config.get("models", []):
            if not isinstance(model_config, dict):
                continue
            if model_name in {model_config.get("id"), model_config.get("name")}:
                return str(provider_name), provider_config, model_config

    if len(providers) == 1:
        provider_name, provider_config = next(iter(providers.items()))
        if isinstance(provider_config, dict):
            return str(provider_name), provider_config, None

    raise ValueError(f"Primary model '{model_name}' was not found in providers.*.models.")


def update_config_from_json(config_json: dict[str, Any]) -> ModelConfig:
    global PROVIDER_MODELS
    primary = str(config_json.get("primary") or "").strip()
    if not primary:
        raise ValueError("JSON config must include a primary model id.")

    providers = config_json.get("providers", {})
    if not isinstance(providers, dict) or not providers:
        raise ValueError("JSON config must include at least one provider.")

    for provider_name, provider_config in providers.items():
        if isinstance(provider_config, dict):
            PROVIDER_MODELS[str(provider_name).lower()] = _model_ids(provider_config)

    provider, provider_config, model_config = _find_provider_for_model(config_json, primary)
    model_api = model_config.get("api") if isinstance(model_config, dict) else None
    api_type = str(model_api or provider_config.get("api") or "openai-chat")
    return update_config(
        provider=provider,
        api_key=str(provider_config.get("apiKey") or provider_config.get("api_key") or ""),
        model=primary,
        base_url=str(provider_config.get("baseUrl") or provider_config.get("base_url") or ""),
        api_type=api_type,
    )


def update_config(provider: str, api_key: str, model: str, base_url: str = "", api_type: str = "openai-chat") -> ModelConfig:
    global _config, PROVIDER_MODELS
    provider = provider.lower()
    if provider not in PROVIDER_MODELS:
        PROVIDER_MODELS[provider] = [model] if model else []
    elif model and model not in PROVIDER_MODELS[provider]:
        PROVIDER_MODELS[provider].append(model)
    resolved_key = api_key or (_config.api_key if provider == _config.provider else default_api_key(provider))
    _config = ModelConfig(
        provider=provider,
        api_key=resolved_key,
        model=model or DEFAULT_MODELS.get(provider, ""),
        base_url=base_url or DEFAULT_BASE_URLS.get(provider, ""),
        api_type=api_type or "openai-chat",
    )
    return _config
