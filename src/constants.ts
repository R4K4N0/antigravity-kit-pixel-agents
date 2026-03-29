// ── Timing (ms) ──────────────────────────────────────────────
export const JSONL_POLL_INTERVAL_MS = 1000;
export const FILE_WATCHER_POLL_INTERVAL_MS = 500;
export const PROJECT_SCAN_INTERVAL_MS = 1000;
export const TOOL_DONE_DELAY_MS = 300;
export const PERMISSION_TIMER_DELAY_MS = 7000;
export const TEXT_IDLE_DELAY_MS = 5000;

// ── Display Truncation ──────────────────────────────────────
export const BASH_COMMAND_DISPLAY_MAX_LENGTH = 30;
export const TASK_DESCRIPTION_DISPLAY_MAX_LENGTH = 40;

// ── User-Level Layout Persistence ─────────────────────────────
export const LAYOUT_FILE_DIR = '.ag-kit-pixel-agents';
export const LAYOUT_FILE_NAME = 'layout.json';
export const CONFIG_FILE_NAME = 'config.json';
export const LAYOUT_FILE_POLL_INTERVAL_MS = 2000;
export const LAYOUT_REVISION_KEY = 'layoutRevision';

// ── Settings Persistence ────────────────────────────────────
export const GLOBAL_KEY_SOUND_ENABLED = 'ag-kit-pixel-agents.soundEnabled';

// ── VS Code Identifiers ─────────────────────────────────────
export const VIEW_ID = 'ag-kit-pixel-agents.panelView';
export const COMMAND_SHOW_PANEL = 'ag-kit-pixel-agents.showPanel';
export const COMMAND_EXPORT_DEFAULT_LAYOUT = 'ag-kit-pixel-agents.exportDefaultLayout';
export const WORKSPACE_KEY_AGENTS = 'ag-kit-pixel-agents.agents';
export const WORKSPACE_KEY_AGENT_SEATS = 'ag-kit-pixel-agents.agentSeats';
export const WORKSPACE_KEY_LAYOUT = 'ag-kit-pixel-agents.layout';

// ── Antigravity Kit ──────────────────────────────────────────
// Prefixo do terminal criado ao spawnar um agente do Kit
export const TERMINAL_NAME_PREFIX = 'AG Kit';

// Mapeamento dos 20 agentes do Antigravity Kit → label amigável
export const AG_KIT_AGENTS: Record<string, string> = {
  'orchestrator':            '🎯 Orchestrator',
  'project-planner':         '📋 Project Planner',
  'frontend-specialist':     '🎨 Frontend Spec.',
  'backend-specialist':      '⚙️  Backend Spec.',
  'database-architect':      '🗄️  DB Architect',
  'mobile-developer':        '📱 Mobile Dev',
  'game-developer':          '🎮 Game Dev',
  'devops-engineer':         '🚀 DevOps Eng.',
  'security-auditor':        '🔒 Security Auditor',
  'penetration-tester':      '🔴 Pen Tester',
  'test-engineer':           '🧪 Test Engineer',
  'debugger':                '🐛 Debugger',
  'performance-optimizer':   '⚡ Perf. Optimizer',
  'seo-specialist':          '📈 SEO Specialist',
  'documentation-writer':    '📝 Docs Writer',
  'product-manager':         '💼 Product Manager',
  'product-owner':           '🏆 Product Owner',
  'qa-automation-engineer':  '🤖 QA Automation',
  'code-archaeologist':      '🏛️  Code Archaeologist',
  'explorer-agent':          '🔍 Explorer Agent',
};

// Mapeamento de agentId numérico → nome do agente do Kit (preenchido em runtime)
export const agentKitRoles = new Map<number, string>();
