import { useEffect, useRef, useState } from 'react';

import type { WorkspaceFolder } from '../hooks/useExtensionMessages.js';
import { vscode } from '../vscodeApi.js';
import { SettingsModal } from './SettingsModal.js';

// Antigravity Kit — 20 agentes disponíveis
const AG_KIT_AGENTS = [
  { id: 'orchestrator',            label: '🎯 Orchestrator',        role: 'Coordenação'        },
  { id: 'project-planner',         label: '📋 Project Planner',     role: 'Planejamento'       },
  { id: 'frontend-specialist',     label: '🎨 Frontend Spec.',      role: 'UI/UX'              },
  { id: 'backend-specialist',      label: '⚙️ Backend Spec.',       role: 'API & Logic'        },
  { id: 'database-architect',      label: '🗄️ DB Architect',        role: 'Schema & SQL'       },
  { id: 'mobile-developer',        label: '📱 Mobile Dev',          role: 'iOS/Android/RN'     },
  { id: 'game-developer',          label: '🎮 Game Dev',            role: 'Game Logic'         },
  { id: 'devops-engineer',         label: '🚀 DevOps Eng.',         role: 'CI/CD & Docker'     },
  { id: 'security-auditor',        label: '🔒 Security Auditor',    role: 'Segurança'          },
  { id: 'penetration-tester',      label: '🔴 Pen Tester',          role: 'Ofensivo'           },
  { id: 'test-engineer',           label: '🧪 Test Engineer',       role: 'Testing'            },
  { id: 'debugger',                label: '🐛 Debugger',            role: 'Root Cause'         },
  { id: 'performance-optimizer',   label: '⚡ Perf. Optimizer',     role: 'Speed & Vitals'     },
  { id: 'seo-specialist',          label: '📈 SEO Specialist',      role: 'Ranking'            },
  { id: 'documentation-writer',    label: '📝 Docs Writer',         role: 'Documentação'       },
  { id: 'product-manager',         label: '💼 Product Manager',     role: 'Requisitos'         },
  { id: 'product-owner',           label: '🏆 Product Owner',       role: 'Backlog/MVP'        },
  { id: 'qa-automation-engineer',  label: '🤖 QA Automation',       role: 'E2E & CI'           },
  { id: 'code-archaeologist',      label: '🏛️ Code Archaeologist',   role: 'Legacy/Refactor'    },
  { id: 'explorer-agent',          label: '🔍 Explorer Agent',      role: 'Codebase Analysis'  },
];

interface BottomToolbarProps {
  isEditMode: boolean;
  onOpenClaude: () => void;
  onToggleEditMode: () => void;
  isDebugMode: boolean;
  onToggleDebugMode: () => void;
  alwaysShowOverlay: boolean;
  onToggleAlwaysShowOverlay: () => void;
  workspaceFolders: WorkspaceFolder[];
  externalAssetDirectories: string[];
}

const panelStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 10,
  left: 10,
  zIndex: 'var(--pixel-controls-z)',
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  background: 'var(--pixel-bg)',
  border: '2px solid var(--pixel-border)',
  borderRadius: 0,
  padding: '4px 6px',
  boxShadow: 'var(--pixel-shadow)',
};

const btnBase: React.CSSProperties = {
  padding: '5px 10px',
  fontSize: '24px',
  color: 'var(--pixel-text)',
  background: 'var(--pixel-btn-bg)',
  border: '2px solid transparent',
  borderRadius: 0,
  cursor: 'pointer',
};

const btnActive: React.CSSProperties = {
  ...btnBase,
  background: 'var(--pixel-active-bg)',
  border: '2px solid var(--pixel-accent)',
};

export function BottomToolbar({
  isEditMode,
  onOpenClaude,
  onToggleEditMode,
  isDebugMode,
  onToggleDebugMode,
  alwaysShowOverlay,
  onToggleAlwaysShowOverlay,
  workspaceFolders,
  externalAssetDirectories,
}: BottomToolbarProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  // AG Kit: menu de seleção de agente
  const [isAgentMenuOpen, setIsAgentMenuOpen] = useState(false);
  const [hoveredAgent, setHoveredAgent] = useState<string | null>(null);
  const [isFolderPickerOpen, setIsFolderPickerOpen] = useState(false);
  const [hoveredFolder, setHoveredFolder] = useState<number | null>(null);
  const [isBypassMenuOpen, setIsBypassMenuOpen] = useState(false);
  const [hoveredBypass, setHoveredBypass] = useState<number | null>(null);
  const agentMenuRef = useRef<HTMLDivElement>(null);
  const folderPickerRef = useRef<HTMLDivElement>(null);
  const pendingBypassRef = useRef(false);
  const pendingKitRoleRef = useRef<string | undefined>(undefined);

  // Fecha menus ao clicar fora
  useEffect(() => {
    if (!isAgentMenuOpen && !isFolderPickerOpen && !isBypassMenuOpen) return;
    const handleClick = (e: MouseEvent) => {
      const inAgentMenu = agentMenuRef.current?.contains(e.target as Node);
      const inFolderPicker = folderPickerRef.current?.contains(e.target as Node);
      if (!inAgentMenu && !inFolderPicker) {
        setIsAgentMenuOpen(false);
        setIsFolderPickerOpen(false);
        setIsBypassMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isAgentMenuOpen, isFolderPickerOpen, isBypassMenuOpen]);

  const hasMultipleFolders = workspaceFolders.length > 1;

  // Ao escolher um agente do Kit
  const handleAgentSelect = (kitRole: string, bypassPermissions = false) => {
    setIsAgentMenuOpen(false);
    setIsBypassMenuOpen(false);
    if (hasMultipleFolders) {
      pendingKitRoleRef.current = kitRole;
      pendingBypassRef.current = bypassPermissions;
      setIsFolderPickerOpen(true);
    } else {
      vscode.postMessage({ type: 'openClaude', kitRole, bypassPermissions });
    }
  };

  const handleFolderSelect = (folder: WorkspaceFolder) => {
    setIsFolderPickerOpen(false);
    const bypassPermissions = pendingBypassRef.current;
    const kitRole = pendingKitRoleRef.current;
    pendingBypassRef.current = false;
    pendingKitRoleRef.current = undefined;
    vscode.postMessage({ type: 'openClaude', folderPath: folder.path, bypassPermissions, kitRole });
  };

  const handleBypassSelect = (bypassPermissions: boolean) => {
    setIsBypassMenuOpen(false);
    if (hasMultipleFolders) {
      pendingBypassRef.current = bypassPermissions;
      setIsAgentMenuOpen(true);
    } else {
      // Abre o menu de agentes com flag de bypass pendente
      pendingBypassRef.current = bypassPermissions;
      setIsAgentMenuOpen(true);
    }
  };

  return (
    <div style={panelStyle}>
      {/* ── Botão principal + Agent (abre menu do Kit) ── */}
      <div ref={agentMenuRef} style={{ position: 'relative' }}>
        <button
          onClick={() => { setIsBypassMenuOpen(false); setIsAgentMenuOpen((v) => !v); }}
          onContextMenu={(e) => { e.preventDefault(); setIsAgentMenuOpen(false); setIsBypassMenuOpen((v) => !v); }}
          onMouseEnter={() => setHovered('agent')}
          onMouseLeave={() => setHovered(null)}
          style={{
            ...btnBase,
            padding: '5px 12px',
            background:
              hovered === 'agent' || isAgentMenuOpen || isBypassMenuOpen
                ? 'var(--pixel-agent-hover-bg)'
                : 'var(--pixel-agent-bg)',
            border: '2px solid var(--pixel-agent-border)',
            color: 'var(--pixel-agent-text)',
          }}
        >
          + Agent
        </button>

        {/* Menu bypass (clique direito) */}
        {isBypassMenuOpen && (
          <div style={{
            position: 'absolute', bottom: '100%', left: 0, marginBottom: 4,
            background: 'var(--pixel-bg)', border: '2px solid var(--pixel-border)',
            borderRadius: 0, padding: 4, boxShadow: 'var(--pixel-shadow)',
            minWidth: 180, zIndex: 'var(--pixel-controls-z)',
          }}>
            <button onClick={() => handleBypassSelect(false)}
              onMouseEnter={() => setHoveredBypass(0)} onMouseLeave={() => setHoveredBypass(null)}
              style={{ display:'block', width:'100%', textAlign:'left', padding:'6px 10px',
                fontSize:'24px', color:'var(--pixel-text)', border:'none', borderRadius:0, cursor:'pointer',
                background: hoveredBypass === 0 ? 'rgba(255,255,255,0.08)' : 'transparent' }}>
              Normal
            </button>
            <div style={{ height:1, margin:'4px 0', background:'var(--pixel-border)' }} />
            <button onClick={() => handleBypassSelect(true)}
              onMouseEnter={() => setHoveredBypass(1)} onMouseLeave={() => setHoveredBypass(null)}
              style={{ display:'block', width:'100%', textAlign:'left', padding:'6px 10px',
                fontSize:'24px', color:'var(--pixel-warning-text)', border:'none', borderRadius:0,
                cursor:'pointer', whiteSpace:'nowrap',
                background: hoveredBypass === 1 ? 'rgba(255,255,255,0.08)' : 'transparent' }}>
              <span style={{ fontSize:'16px' }}>⚡</span> Bypass Permissions
            </button>
          </div>
        )}

        {/* Menu de seleção do agente do Kit */}
        {isAgentMenuOpen && (
          <div style={{
            position: 'absolute', bottom: '100%', left: 0, marginBottom: 4,
            background: 'var(--pixel-bg)', border: '2px solid var(--pixel-border)',
            borderRadius: 0, boxShadow: 'var(--pixel-shadow)',
            width: 240, maxHeight: 360, overflowY: 'auto',
            zIndex: 'var(--pixel-controls-z)',
          }}>
            <div style={{ padding: '6px 10px 4px', fontSize:'16px',
              color:'var(--pixel-text-dim)', borderBottom:'1px solid var(--pixel-border)' }}>
              Antigravity Kit — Choose Agent
            </div>
            {AG_KIT_AGENTS.map((agent) => (
              <button
                key={agent.id}
                onClick={() => handleAgentSelect(agent.id, pendingBypassRef.current)}
                onMouseEnter={() => setHoveredAgent(agent.id)}
                onMouseLeave={() => setHoveredAgent(null)}
                style={{
                  display: 'flex', flexDirection: 'column', width: '100%', textAlign: 'left',
                  padding: '5px 10px', border: 'none', borderRadius: 0, cursor: 'pointer',
                  background: hoveredAgent === agent.id ? 'var(--pixel-btn-hover-bg)' : 'transparent',
                }}
              >
                <span style={{ fontSize:'22px', color:'var(--pixel-text)' }}>{agent.label}</span>
                <span style={{ fontSize:'16px', color:'var(--pixel-text-dim)' }}>{agent.role}</span>
              </button>
            ))}
          </div>
        )}

        {/* Folder picker (workspace multi-root) */}
        {isFolderPickerOpen && (
          <div ref={folderPickerRef} style={{
            position:'absolute', bottom:'100%', left:0, marginBottom:4,
            background:'var(--pixel-bg)', border:'2px solid var(--pixel-border)',
            borderRadius:0, boxShadow:'var(--pixel-shadow)',
            minWidth:160, zIndex:'var(--pixel-controls-z)',
          }}>
            {workspaceFolders.map((folder, i) => (
              <button key={folder.path} onClick={() => handleFolderSelect(folder)}
                onMouseEnter={() => setHoveredFolder(i)} onMouseLeave={() => setHoveredFolder(null)}
                style={{ display:'block', width:'100%', textAlign:'left', padding:'6px 10px',
                  fontSize:'22px', color:'var(--pixel-text)', border:'none', borderRadius:0,
                  cursor:'pointer', whiteSpace:'nowrap',
                  background: hoveredFolder === i ? 'var(--pixel-btn-hover-bg)' : 'transparent' }}>
                {folder.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Layout ── */}
      <button onClick={onToggleEditMode}
        onMouseEnter={() => setHovered('edit')} onMouseLeave={() => setHovered(null)}
        style={isEditMode ? { ...btnActive } : {
          ...btnBase, background: hovered === 'edit' ? 'var(--pixel-btn-hover-bg)' : btnBase.background,
        }}
        title="Edit office layout">
        Layout
      </button>

      {/* ── Settings ── */}
      <div style={{ position:'relative' }}>
        <button onClick={() => setIsSettingsOpen((v) => !v)}
          onMouseEnter={() => setHovered('settings')} onMouseLeave={() => setHovered(null)}
          style={isSettingsOpen ? { ...btnActive } : {
            ...btnBase, background: hovered === 'settings' ? 'var(--pixel-btn-hover-bg)' : btnBase.background,
          }}
          title="Settings">
          Settings
        </button>
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          isDebugMode={isDebugMode}
          onToggleDebugMode={onToggleDebugMode}
          alwaysShowOverlay={alwaysShowOverlay}
          onToggleAlwaysShowOverlay={onToggleAlwaysShowOverlay}
          externalAssetDirectories={externalAssetDirectories}
        />
      </div>
    </div>
  );
}
