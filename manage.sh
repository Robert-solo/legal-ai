#!/usr/bin/env bash
# =============================================================================
# Legal AI Debate System — Service Manager
# 用法:  ./manage.sh [start|stop|restart|status|health|logs|build]
# =============================================================================

set -euo pipefail

# ── 路径 ─────────────────────────────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"
LOG_DIR="$SCRIPT_DIR/logs"
BACKEND_LOG="$LOG_DIR/backend.log"
FRONTEND_LOG="$LOG_DIR/frontend.log"
PID_DIR="$SCRIPT_DIR/.pids"
BACKEND_PID="$PID_DIR/backend.pid"
FRONTEND_PID="$PID_DIR/frontend.pid"

# ── 端口 ─────────────────────────────────────────────────────────────────────
BACKEND_PORT="${BACKEND_PORT:-8001}"
FRONTEND_PORT="${FRONTEND_PORT:-3001}"

# ── 运行时 ───────────────────────────────────────────────────────────────────
PYTHON="${PYTHON:-python3}"
NODE_ENV="${NODE_ENV:-production}"

# ── 颜色 ─────────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
BLUE='\033[0;34m'; CYAN='\033[0;36m'; BOLD='\033[1m'; RESET='\033[0m'

# ── 工具函数 ─────────────────────────────────────────────────────────────────
log()   { echo -e "${BLUE}[$(date '+%H:%M:%S')]${RESET} $*"; }
ok()    { echo -e "${GREEN}[$(date '+%H:%M:%S')] ✓${RESET} $*"; }
warn()  { echo -e "${YELLOW}[$(date '+%H:%M:%S')] ⚠${RESET} $*"; }
err()   { echo -e "${RED}[$(date '+%H:%M:%S')] ✗${RESET} $*" >&2; }
header(){ echo -e "\n${BOLD}${CYAN}$*${RESET}"; }

mkdir -p "$LOG_DIR" "$PID_DIR"

# ── 进程管理 ─────────────────────────────────────────────────────────────────
pid_of_port() { lsof -ti :"$1" 2>/dev/null | head -1 || true; }

is_running() {
  local pidfile="$1"
  [[ -f "$pidfile" ]] || return 1
  local pid; pid=$(cat "$pidfile")
  kill -0 "$pid" 2>/dev/null
}

stop_service() {
  local name="$1" pidfile="$2" port="$3"
  if is_running "$pidfile"; then
    local pid; pid=$(cat "$pidfile")
    kill "$pid" 2>/dev/null && ok "Stopped $name (pid $pid)" || warn "$name already gone"
    rm -f "$pidfile"
  else
    # 兜底：按端口 kill
    local pid; pid=$(pid_of_port "$port")
    if [[ -n "$pid" ]]; then
      kill "$pid" 2>/dev/null && ok "Stopped $name on :$port (pid $pid)"
    else
      warn "$name was not running"
    fi
  fi
}

wait_for_port() {
  local name="$1" port="$2" timeout="${3:-30}"
  local i=0
  while ! lsof -ti :"$port" &>/dev/null; do
    sleep 1; i=$((i+1))
    [[ $i -ge $timeout ]] && { err "$name did not start on :$port within ${timeout}s"; return 1; }
  done
  ok "$name listening on :$port"
}

wait_for_http() {
  local name="$1" url="$2" timeout="${3:-60}"
  local i=0
  while ! curl -sf "$url" &>/dev/null; do
    sleep 1; i=$((i+1))
    [[ $i -ge $timeout ]] && { err "$name not reachable at $url within ${timeout}s"; return 1; }
  done
  ok "$name healthy at $url"
}

# ── 后端 ─────────────────────────────────────────────────────────────────────
start_backend() {
  header "Starting Backend (FastAPI :$BACKEND_PORT)"

  # 检查 Python 虚拟环境 / 依赖
  if [[ ! -f "$BACKEND_DIR/.venv/bin/uvicorn" ]]; then
    log "No venv found, checking system uvicorn…"
    if ! command -v uvicorn &>/dev/null; then
      err "uvicorn not found. Run:  cd backend && pip install -r requirements.txt"
      exit 1
    fi
    UVICORN="uvicorn"
  else
    UVICORN="$BACKEND_DIR/.venv/bin/uvicorn"
  fi

  if is_running "$BACKEND_PID"; then
    warn "Backend already running (pid $(cat "$BACKEND_PID"))"
    return 0
  fi

  # 端口占用检查
  local existing; existing=$(pid_of_port "$BACKEND_PORT")
  if [[ -n "$existing" ]]; then
    warn "Port $BACKEND_PORT already in use by pid $existing — killing…"
    kill "$existing" 2>/dev/null; sleep 1
  fi

  (
    cd "$BACKEND_DIR"
    nohup "$UVICORN" main:app \
      --host 0.0.0.0 \
      --port "$BACKEND_PORT" \
      --log-level info \
      >>"$BACKEND_LOG" 2>&1 &
    echo $! >"$BACKEND_PID"
  )

  wait_for_http "Backend" "http://localhost:$BACKEND_PORT/api/health" 30
}

stop_backend() {
  header "Stopping Backend"
  stop_service "Backend" "$BACKEND_PID" "$BACKEND_PORT"
}

# ── 前端 ─────────────────────────────────────────────────────────────────────
start_frontend() {
  header "Starting Frontend (Next.js :$FRONTEND_PORT)"

  if is_running "$FRONTEND_PID"; then
    warn "Frontend already running (pid $(cat "$FRONTEND_PID"))"
    return 0
  fi

  local existing; existing=$(pid_of_port "$FRONTEND_PORT")
  if [[ -n "$existing" ]]; then
    warn "Port $FRONTEND_PORT already in use by pid $existing — killing…"
    kill "$existing" 2>/dev/null; sleep 1
  fi

  # Production build 存在则用 next start，否则 next dev
  if [[ -d "$FRONTEND_DIR/.next" && "$NODE_ENV" == "production" ]]; then
    log "Using production build (next start)"
    (
      cd "$FRONTEND_DIR"
      nohup npm run start -- --port "$FRONTEND_PORT" \
        >>"$FRONTEND_LOG" 2>&1 &
      echo $! >"$FRONTEND_PID"
    )
  else
    log "Using dev server (next dev)"
    (
      cd "$FRONTEND_DIR"
      nohup npm run dev -- --port "$FRONTEND_PORT" \
        >>"$FRONTEND_LOG" 2>&1 &
      echo $! >"$FRONTEND_PID"
    )
  fi

  wait_for_http "Frontend" "http://localhost:$FRONTEND_PORT/" 60
}

stop_frontend() {
  header "Stopping Frontend"
  stop_service "Frontend" "$FRONTEND_PID" "$FRONTEND_PORT"
}

# ── build ─────────────────────────────────────────────────────────────────────
cmd_build() {
  header "Building Frontend for Production"
  cd "$FRONTEND_DIR"
  npm run build
  ok "Build complete — .next/ ready"
}

# ── start / stop / restart ────────────────────────────────────────────────────
cmd_start() {
  start_backend
  start_frontend
  echo ""
  ok "All services started"
  echo -e "  Backend  → ${CYAN}http://localhost:$BACKEND_PORT/api/health${RESET}"
  echo -e "  Frontend → ${CYAN}http://localhost:$FRONTEND_PORT${RESET}"
  echo -e "  Logs     → ${CYAN}$LOG_DIR/${RESET}"
}

cmd_stop() {
  stop_frontend
  stop_backend
  echo ""
  ok "All services stopped"
}

cmd_restart() {
  header "Restarting All Services"
  stop_frontend
  stop_backend
  sleep 1
  start_backend
  start_frontend
  echo ""
  ok "All services restarted"
}

# ── status ────────────────────────────────────────────────────────────────────
cmd_status() {
  header "Service Status"
  echo ""

  # Backend
  local b_pid="" b_status="" b_health=""
  if is_running "$BACKEND_PID"; then
    b_pid=$(cat "$BACKEND_PID")
    b_status="${GREEN}● running${RESET} (pid $b_pid)"
  else
    b_pid=$(pid_of_port "$BACKEND_PORT")
    if [[ -n "$b_pid" ]]; then
      b_status="${YELLOW}● running (untracked)${RESET} (pid $b_pid)"
    else
      b_status="${RED}● stopped${RESET}"
    fi
  fi
  if curl -sf "http://localhost:$BACKEND_PORT/api/health" &>/dev/null; then
    b_health="${GREEN}healthy${RESET}"
  else
    b_health="${RED}unreachable${RESET}"
  fi
  printf "  %-12s %b   health: %b\n" "Backend" "$b_status" "$b_health"

  # Frontend
  local f_pid="" f_status="" f_health=""
  if is_running "$FRONTEND_PID"; then
    f_pid=$(cat "$FRONTEND_PID")
    f_status="${GREEN}● running${RESET} (pid $f_pid)"
  else
    f_pid=$(pid_of_port "$FRONTEND_PORT")
    if [[ -n "$f_pid" ]]; then
      f_status="${YELLOW}● running (untracked)${RESET} (pid $f_pid)"
    else
      f_status="${RED}● stopped${RESET}"
    fi
  fi
  if curl -sf "http://localhost:$FRONTEND_PORT/" &>/dev/null; then
    f_health="${GREEN}healthy${RESET}"
  else
    f_health="${RED}unreachable${RESET}"
  fi
  printf "  %-12s %b   health: %b\n" "Frontend" "$f_status" "$f_health"

  # Database
  local db_file="$BACKEND_DIR/debate_history.db"
  if [[ -f "$db_file" ]]; then
    local records; records=$(sqlite3 "$db_file" "SELECT COUNT(*) FROM debate_records;" 2>/dev/null || echo "?")
    local db_size; db_size=$(du -sh "$db_file" | cut -f1)
    printf "  %-12s %b   records: %s  size: %s\n" "Database" "${GREEN}● present${RESET}" "$records" "$db_size"
  else
    printf "  %-12s %b\n" "Database" "${YELLOW}● not initialized${RESET}"
  fi

  echo ""
}

# ── health (持续监控) ─────────────────────────────────────────────────────────
cmd_health() {
  header "Health Monitor (Ctrl+C to stop)"
  local interval="${1:-10}"
  echo -e "  Checking every ${interval}s\n"

  while true; do
    local ts; ts=$(date '+%Y-%m-%d %H:%M:%S')
    local b_ok f_ok

    if curl -sf "http://localhost:$BACKEND_PORT/api/health" &>/dev/null; then
      b_ok="${GREEN}✓ healthy${RESET}"
    else
      b_ok="${RED}✗ DOWN${RESET}"
      warn "Backend is DOWN at $ts — attempting restart…"
      start_backend
    fi

    if curl -sf "http://localhost:$FRONTEND_PORT/" &>/dev/null; then
      f_ok="${GREEN}✓ healthy${RESET}"
    else
      f_ok="${RED}✗ DOWN${RESET}"
      warn "Frontend is DOWN at $ts — attempting restart…"
      start_frontend
    fi

    printf "\r  [%s]  Backend: %b   Frontend: %b   " "$ts" "$b_ok" "$f_ok"
    sleep "$interval"
  done
}

# ── logs ─────────────────────────────────────────────────────────────────────
cmd_logs() {
  local svc="${1:-all}"
  case "$svc" in
    backend)  tail -f "$BACKEND_LOG" ;;
    frontend) tail -f "$FRONTEND_LOG" ;;
    *)
      header "Logs (backend + frontend, Ctrl+C to stop)"
      tail -f "$BACKEND_LOG" "$FRONTEND_LOG"
      ;;
  esac
}

# ── help ─────────────────────────────────────────────────────────────────────
cmd_help() {
  echo ""
  echo -e "${BOLD}Legal AI Debate System — Service Manager${RESET}"
  echo ""
  echo -e "  ${CYAN}./manage.sh start${RESET}             启动所有服务"
  echo -e "  ${CYAN}./manage.sh stop${RESET}              停止所有服务"
  echo -e "  ${CYAN}./manage.sh restart${RESET}           重启所有服务"
  echo -e "  ${CYAN}./manage.sh status${RESET}            查看服务状态 + 数据库信息"
  echo -e "  ${CYAN}./manage.sh health [interval]${RESET} 持续健康监控 (默认每 10s, 自动重启)"
  echo -e "  ${CYAN}./manage.sh logs [backend|frontend]${RESET}  实时查看日志"
  echo -e "  ${CYAN}./manage.sh build${RESET}             生产构建 Next.js"
  echo ""
  echo -e "  ${BOLD}环境变量:${RESET}"
  echo -e "    BACKEND_PORT   后端端口 (默认 8001)"
  echo -e "    FRONTEND_PORT  前端端口 (默认 3001)"
  echo -e "    NODE_ENV       production 时使用 next start (默认 production)"
  echo -e "    PYTHON         Python 解释器路径 (默认 python3)"
  echo ""
  echo -e "  ${BOLD}日志位置:${RESET}"
  echo -e "    $LOG_DIR/backend.log"
  echo -e "    $LOG_DIR/frontend.log"
  echo ""
}

# ── 入口 ─────────────────────────────────────────────────────────────────────
CMD="${1:-help}"
shift 2>/dev/null || true

case "$CMD" in
  start)   cmd_start ;;
  stop)    cmd_stop ;;
  restart) cmd_restart ;;
  status)  cmd_status ;;
  health)  cmd_health "${1:-10}" ;;
  logs)    cmd_logs "${1:-all}" ;;
  build)   cmd_build ;;
  help|--help|-h) cmd_help ;;
  *) err "Unknown command: $CMD"; cmd_help; exit 1 ;;
esac
