/**
 * PixelOfficePanel.tsx
 * 
 * Painel de simulação pixel art do escritório.
 * Usa a imagem gerada pelo Gemini como fundo e renderiza os agentes reais
 * do Antigravity Kit como sprites animados nos seus monitores/mesas corretos.
 * 
 * Integração com a extensão:
 * - agentTools: o que cada agente está fazendo (Read/Write/Bash/etc)
 * - agentKitRoles: mapeamento agentId → role do Kit (backend-specialist, etc)
 * - agentStatuses: status textual de cada agente
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ToolActivity } from '../types.js';

// ── Tipos ──────────────────────────────────────────────────────────────────
interface AgentSimState {
  id: number;
  kitRole: string;
  name: string;
  color: string;
  skin: number;
  // Posição atual no canvas (pixels)
  px: number;
  py: number;
  // Destino
  tx: number;
  ty: number;
  dir: number; // 0=down 1=up 2=right
  // Estado da state machine
  state: AgentSimStateType;
  tool: string;         // ferramenta atual visível
  codeScroll: number;   // scroll do code rain
  chatBubble: ChatBubble | null;
  workTick: number;
}

type AgentSimStateType =
  | 'idle' | 'walking' | 'working'
  | 'walking_cafe' | 'at_cafe'
  | 'walking_reunion' | 'in_reunion';

interface ChatBubble {
  text: string;
  color: string;
  ttl: number;
}

// ── Constantes visuais ─────────────────────────────────────────────────────
// Monitores mapeados pixel-perfect na imagem do Gemini (canvas 680×553)
const MONITOR: Record<number, { x: number; y: number; w: number; h: number }> = {
  0: { x: 30,  y: 236, w: 65, h: 38 },
  1: { x: 100, y: 235, w: 60, h: 39 },
  2: { x: 170, y: 235, w: 70, h: 39 },
  3: { x: 10,  y: 345, w: 68, h: 39 },
  4: { x: 497, y: 237, w: 70, h: 27 },
  5: { x: 497, y: 225, w: 70, h: 25 },
};

// Posição sentado (cadeira) e em pé (walkable) por slot
const SIT:  Record<number, [number, number]> = {
  0:[62,308], 1:[130,308], 2:[207,308], 3:[44,415], 4:[532,298], 5:[532,280],
};
const WALK: Record<number, [number, number]> = {
  0:[62,325], 1:[130,325], 2:[207,325], 3:[44,432], 4:[532,315], 5:[532,295],
};

// Destinos especiais (café, reunião, lounge)
const SPECIALS = {
  reunion:   [130, 140] as [number, number],
  cafe_sofa: [326, 162] as [number, number],
  cafe_bar:  [379, 148] as [number, number],
  lounge1:   [578, 162] as [number, number],
  lounge2:   [638, 162] as [number, number],
};

// Code snippets por slot (mapeados ao tipo de agente)
const CODE_SNIPPETS: Record<string, string[]> = {
  'orchestrator':          ['orchestrate(tasks)','assign(agents)','monitor()','sync(team)'],
  'frontend-specialist':   ['<Button onClick={fn}','  className="px-4"','  variant="ghost"','>Open</>'],
  'backend-specialist':    ['router.get(/agents','  async(req,res)=>{','  const d=await db','  res.json(d)})'],
  'database-architect':    ['CREATE TABLE tasks(','  id SERIAL PK,','  name VARCHAR,','  status TEXT);'],
  'debugger':              ['console.log(err)','stack: TypeError','  agent.ts:42','fix: null check'],
  'devops-engineer':       ['docker build -t .','kubectl apply -f','✓ deploy done','pod Running 1/1'],
  'test-engineer':         ['describe("agents"','  it("returns 200"','  expect(res).toBe','  200) ✓'],
  'security-auditor':      ['audit.scan(deps)','vuln: CVE-2024-x','severity: medium','patched: true'],
  'mobile-developer':      ['Widget build(ctx){','  return Scaffold(','  body: AgentList()',')}'],
  'default':               ['processing...','analyzing data','running checks','done ✓'],
};

// Paleta de cores por role do Kit
const ROLE_COLOR: Record<string, string> = {
  'orchestrator':          '#c9b1ff',
  'frontend-specialist':   '#e080c0',
  'backend-specialist':    '#60a8e0',
  'database-architect':    '#fcd34d',
  'debugger':              '#fb923c',
  'devops-engineer':       '#3fb950',
  'test-engineer':         '#84cc16',
  'security-auditor':      '#f87171',
  'mobile-developer':      '#67e8f9',
  'performance-optimizer': '#a78bfa',
  'documentation-writer':  '#94a3b8',
  'product-manager':       '#f472b6',
  'product-owner':         '#34d399',
  'qa-automation-engineer':'#4ade80',
  'code-archaeologist':    '#fbbf24',
  'explorer-agent':        '#38bdf8',
  'project-planner':       '#c084fc',
  'game-developer':        '#f97316',
  'penetration-tester':    '#ef4444',
  'seo-specialist':        '#a3e635',
  'default':               '#8b949e',
};

const ROLE_NAME: Record<string, string> = {
  'orchestrator':          '🎯 Orchestrator',
  'frontend-specialist':   '🎨 Frontend',
  'backend-specialist':    '⚙️ Backend',
  'database-architect':    '🗄️ DB Arch.',
  'debugger':              '🐛 Debugger',
  'devops-engineer':       '🚀 DevOps',
  'test-engineer':         '🧪 QA/Test',
  'security-auditor':      '🔒 Security',
  'mobile-developer':      '📱 Mobile',
  'performance-optimizer': '⚡ Perf.',
  'documentation-writer':  '📝 Docs',
  'product-manager':       '💼 PM',
  'product-owner':         '🏆 PO',
  'qa-automation-engineer':'🤖 QA Auto',
  'code-archaeologist':    '🏛️ Archeologist',
  'explorer-agent':        '🔍 Explorer',
  'default':               '👤 Agent',
};

const CHAT_CAFE = [
  ['E o PR?','Quase pronto!','Testou tudo?'],
  ['Esse bug...','Viu o stack?','É no middleware'],
  ['Café bom hoje','Sempre ☕','Melhor q standup'],
  ['Próxima sprint?','Muita coisa','Vamos conseguir!'],
];

const STATE_COLOR: Record<AgentSimStateType, string> = {
  idle:'#484f58', walking:'#388bfd', working:'#3fb950',
  walking_cafe:'#fbbf24', at_cafe:'#f97316',
  walking_reunion:'#c9b1ff', in_reunion:'#c9b1ff',
};

// ── Props ──────────────────────────────────────────────────────────────────
interface PixelOfficePanelProps {
  /** IDs dos agentes ativos */
  agents: number[];
  /** Ferramentas ativas por agente */
  agentTools: Record<number, ToolActivity[]>;
  /** Roles do Antigravity Kit por agente */
  agentKitRoles: Record<number, string>;
  /** Status textual por agente */
  agentStatuses: Record<number, string>;
  /** URL da imagem de fundo (office_layout.png) */
  backgroundUrl: string;
  /** URL base dos sprites dos personagens */
  spritesBaseUrl: string;
}

// ── Componente principal ───────────────────────────────────────────────────
export function PixelOfficePanel({
  agents,
  agentTools,
  agentKitRoles,
  agentStatuses,
  backgroundUrl,
  spritesBaseUrl,
}: PixelOfficePanelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgImgRef  = useRef<HTMLImageElement | null>(null);
  const spritesRef = useRef<Record<string, HTMLImageElement>>({});
  const agentsRef  = useRef<AgentSimState[]>([]);
  const tickRef    = useRef(0);
  const rafRef     = useRef<number>(0);

  // ── Sincronizar agentes reais com estado da simulação ──────────────────
  useEffect(() => {
    const currentIds = new Set(agentsRef.current.map(a => a.id));
    const newIds = new Set(agents);

    // Remover agentes que saíram
    agentsRef.current = agentsRef.current.filter(a => newIds.has(a.id));

    // Adicionar novos agentes
    agents.forEach((id, idx) => {
      if (currentIds.has(id)) return;
      const slot = idx % 6; // mapear para os 6 slots disponíveis
      const kitRole = agentKitRoles[id] || 'default';
      const walkPos = WALK[slot] || WALK[0];
      agentsRef.current.push({
        id, kitRole,
        name:  ROLE_NAME[kitRole]  || `Agent ${id}`,
        color: ROLE_COLOR[kitRole] || ROLE_COLOR.default,
        skin:  slot % 6,
        px: walkPos[0], py: walkPos[1],
        tx: walkPos[0], ty: walkPos[1],
        dir: 0,
        state: 'idle',
        tool: '',
        codeScroll: 0,
        chatBubble: null,
        workTick: 0,
      });
    });

    // Atualizar roles se mudaram
    agentsRef.current.forEach(ag => {
      const role = agentKitRoles[ag.id];
      if (role && role !== ag.kitRole) {
        ag.kitRole = role;
        ag.name  = ROLE_NAME[role]  || ag.name;
        ag.color = ROLE_COLOR[role] || ag.color;
      }
    });
  }, [agents, agentKitRoles]);

  // ── Sincronizar ferramentas com estado working/idle ────────────────────
  useEffect(() => {
    agentsRef.current.forEach((ag, idx) => {
      const tools = agentTools[ag.id] || [];
      const activeTool = tools.find(t => !t.done);
      const slot = idx % 6;

      if (activeTool && ag.state === 'idle') {
        // Agente recebeu tarefa → vai para a mesa
        ag.tool  = activeTool.status;
        ag.state = 'walking';
        ag.workTick = 80 + Math.floor(Math.random() * 120);
        const w = WALK[slot] || WALK[0];
        ag.tx = w[0]; ag.ty = w[1];
      } else if (!activeTool && ag.state === 'working') {
        // Ferramenta concluída → vai ao café
        ag.state = 'walking_cafe';
        ag.tool  = '';
        const spots = [SPECIALS.cafe_sofa, SPECIALS.cafe_bar, SPECIALS.lounge1, SPECIALS.lounge2];
        const dest  = spots[Math.floor(Math.random() * spots.length)];
        ag.tx = dest[0]; ag.ty = dest[1];
      } else if (activeTool && ag.state === 'working') {
        // Atualizar label da ferramenta em tempo real
        ag.tool = activeTool.status;
      }
    });
  }, [agentTools]);

  // ── Carregar imagens ───────────────────────────────────────────────────
  useEffect(() => {
    const bg = new Image();
    bg.onload = () => { bgImgRef.current = bg; };
    bg.src = backgroundUrl;

    // Sprites char_0..5
    for (let i = 0; i < 6; i++) {
      const img = new Image();
      img.src = `${spritesBaseUrl}/char_${i}.png`;
      spritesRef.current[`char${i}`] = img;
    }
  }, [backgroundUrl, spritesBaseUrl]);

  // ── Game loop ──────────────────────────────────────────────────────────
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const SPEED = 2.4;

    function moveTo(ag: AgentSimState, x: number, y: number) {
      ag.tx = x; ag.ty = y;
    }

    function onArrived(ag: AgentSimState, slot: number) {
      if (ag.state === 'walking') {
        const s = SIT[slot] || SIT[0];
        ag.px = s[0]; ag.py = s[1]; ag.tx = s[0]; ag.ty = s[1];
        ag.state = 'working'; ag.dir = 1; ag.codeScroll = 0;
      } else if (ag.state === 'walking_cafe') {
        ag.state = 'at_cafe';
        startCafeChat(ag);
      } else if (ag.state === 'walking_reunion') {
        ag.state = 'in_reunion'; ag.dir = 0;
      }
    }

    function startCafeChat(ag: AgentSimState) {
      const near = agentsRef.current.filter(a => a.state === 'at_cafe' && a.id !== ag.id);
      if (!near.length) return;
      const partner = near[Math.floor(Math.random() * near.length)];
      const conv = CHAT_CAFE[Math.floor(Math.random() * CHAT_CAFE.length)];
      let dl = 0;
      conv.forEach((line, i) => {
        const speaker = i % 2 === 0 ? ag : partner;
        setTimeout(() => {
          speaker.chatBubble = { text: line, color: '#f97316', ttl: 200 };
        }, dl);
        dl += 2200;
      });
      // Volta para mesa após café
      setTimeout(() => {
        if (ag.state === 'at_cafe' || ag.state === 'walking_cafe') {
          ag.state = 'idle'; ag.chatBubble = null;
          const w = WALK[agentsRef.current.indexOf(ag) % 6] || WALK[0];
          moveTo(ag, w[0], w[1]);
        }
      }, 5000 + Math.random() * 5000);
    }

    function drawScreen(ctx: CanvasRenderingContext2D, ag: AgentSimState, slot: number) {
      const m = MONITOR[slot];
      if (!m) return;
      ctx.fillStyle = '#050e18';
      ctx.fillRect(m.x, m.y, m.w, m.h);
      ctx.strokeStyle = ag.color; ctx.lineWidth = 0.8;
      ctx.strokeRect(m.x + 0.5, m.y + 0.5, m.w - 1, m.h - 1);
      // CRT scan
      const scanY = m.y + (tickRef.current * 0.6 % m.h);
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(m.x, scanY, m.w, 1.5);
      // Código
      ctx.save();
      ctx.beginPath(); ctx.rect(m.x + 1, m.y + 1, m.w - 2, m.h - 2); ctx.clip();
      const snippetKey = ag.kitRole in CODE_SNIPPETS ? ag.kitRole : 'default';
      const lines = CODE_SNIPPETS[snippetKey]!;
      const repeated = [...lines, ...lines, ...lines, ...lines];
      const lineH = Math.max(7, Math.floor((m.h - 2) / 4));
      const nLines = Math.ceil(m.h / lineH) + 1;
      const scroll = ag.codeScroll;
      const offset = (scroll % 1) * lineH;
      const startIdx = Math.floor(scroll) % repeated.length;
      ctx.font = `${Math.min(6, Math.floor(m.w / 10))}px monospace`;
      ctx.textAlign = 'left';
      for (let i = 0; i < nLines; i++) {
        const li = (startIdx + i) % repeated.length;
        const line = repeated[li]!.slice(0, Math.floor((m.w - 4) / 4.2));
        const ly = m.y + 1 + i * lineH - offset;
        ctx.globalAlpha = 0.25 + (i / nLines) * 0.75;
        ctx.fillStyle = i === nLines - 2 ? ag.color : '#22c55e';
        ctx.fillText(line, m.x + 2, ly + lineH - 1);
      }
      ctx.globalAlpha = 1;
      // Cursor piscando
      if (tickRef.current % 14 < 7) {
        ctx.fillStyle = ag.color; ctx.globalAlpha = 0.9;
        ctx.fillRect(m.x + 2, m.y + m.h - 3, 2, 1);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }

    function drawAgent(ctx: CanvasRenderingContext2D, ag: AgentSimState) {
      const img = spritesRef.current[`char${ag.skin}`];
      if (!img?.complete || !img.width) return;
      const FW = 16, FH = 32, fr = Math.floor(tickRef.current / 6);
      let fi = 0, row = ag.dir;
      if (['walking', 'walking_cafe', 'walking_reunion'].includes(ag.state)) fi = 1 + (fr % 3);
      else if (ag.state === 'working') { row = 1; fi = 4 + (fr % 2); }
      const DW = 24, DH = 48;
      ctx.fillStyle = 'rgba(0,0,0,.38)';
      ctx.beginPath();
      ctx.ellipse(ag.px, ag.py, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(img, fi * FW, row * FH, FW, FH, ag.px - DW / 2, ag.py - DH, DW, DH);
      // Status dot
      ctx.beginPath();
      ctx.arc(ag.px, ag.py - DH - 3, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = STATE_COLOR[ag.state] || '#484f58';
      ctx.fill();
      // Nome quando em movimento
      if (['walking', 'walking_cafe', 'walking_reunion', 'at_cafe'].includes(ag.state)) {
        ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center';
        ctx.fillStyle = ag.color;
        ctx.fillText(ag.name.slice(0, 9), ag.px, ag.py + 5);
      }
    }

    function drawBubble(ctx: CanvasRenderingContext2D, ag: AgentSimState) {
      if (!ag.chatBubble) return;
      const { text, color, ttl } = ag.chatBubble;
      const DH = 48;
      const alpha = Math.min(1, ttl / 18);
      const txt = text.length > 18 ? text.slice(0, 17) + '…' : text;
      const tw = Math.max(txt.length * 5 + 14, 50);
      const bx = ag.px, by = ag.py - DH - 16;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(13,17,23,.96)';
      ctx.beginPath();
      ctx.roundRect(bx - tw / 2, by - 15, tw, 13, 3);
      ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = 'rgba(13,17,23,.96)';
      ctx.beginPath();
      ctx.moveTo(bx - 3, by); ctx.lineTo(bx + 3, by); ctx.lineTo(bx, by + 5);
      ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(bx - 3, by); ctx.lineTo(bx, by + 5); ctx.lineTo(bx + 3, by);
      ctx.stroke();
      ctx.fillStyle = color; ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center';
      ctx.fillText(txt, bx, by - 5);
      ctx.globalAlpha = 1;
    }

    function frame() {
      tickRef.current++;
      ctx.clearRect(0, 0, cv.width, cv.height);
      // Fundo
      if (bgImgRef.current?.complete) {
        ctx.drawImage(bgImgRef.current, 0, 0, cv.width, cv.height);
      }

      // Atualizar estados
      agentsRef.current.forEach((ag, idx) => {
        const slot = idx % 6;
        if (ag.state === 'working') {
          ag.codeScroll += 0.35;
          ag.workTick--;
          if (ag.workTick <= 0 && ag.state === 'working') {
            ag.state = 'walking_cafe';
            const spots = [SPECIALS.cafe_sofa, SPECIALS.cafe_bar, SPECIALS.lounge1, SPECIALS.lounge2];
            const dest = spots[Math.floor(Math.random() * spots.length)];
            ag.tx = dest[0]; ag.ty = dest[1];
          }
        }
        if (ag.chatBubble) {
          ag.chatBubble.ttl--;
          if (ag.chatBubble.ttl <= 0) ag.chatBubble = null;
        }
        // Mover
        const dx = ag.tx - ag.px, dy = ag.ty - ag.py;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > SPEED) {
          ag.px += dx / dist * SPEED; ag.py += dy / dist * SPEED;
          ag.dir = Math.abs(dx) > Math.abs(dy) ? 2 : (dy > 0 ? 0 : 1);
        } else {
          ag.px = ag.tx; ag.py = ag.ty;
          onArrived(ag, slot);
        }
      });

      // Desenhar screens (atrás dos personagens)
      agentsRef.current.forEach((ag, idx) => {
        if (ag.state === 'working') drawScreen(ctx, ag, idx % 6);
      });

      // Personagens por Y
      [...agentsRef.current]
        .sort((a, b) => a.py - b.py)
        .forEach(ag => { drawAgent(ctx, ag); drawBubble(ctx, ag); });

      rafRef.current = requestAnimationFrame(frame);
    }

    rafRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <canvas
        ref={canvasRef}
        width={680}
        height={553}
        style={{ width: '100%', imageRendering: 'pixelated', display: 'block' }}
      />
      {/* Badge de agentes ativos */}
      <div style={{
        position: 'absolute', top: 4, right: 6,
        background: 'rgba(13,17,23,.88)',
        border: '1px solid #21262d',
        borderRadius: 3, padding: '2px 7px',
        fontSize: 9, color: '#484f58', fontFamily: 'monospace',
      }}>
        {agentsRef.current.filter(a => a.state !== 'idle').length} agente(s) ativo(s)
      </div>
    </div>
  );
}
