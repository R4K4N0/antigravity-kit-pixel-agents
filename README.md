# ⬡ Antigravity Kit Pixel Agents

> Fork do [pixel-agents](https://github.com/pablodelucca/pixel-agents) por Pablo De Lucca (MIT) · integrado ao [Antigravity Kit](https://github.com/vudovn/antigravity-kit) por vudovn

Um escritório pixel art animado dentro do **Antigravity IDE** onde os seus **20 agentes de IA** ganham vida — caminham até a própria mesa, digitam código na tela do monitor, vão ao café quando terminam, conversam entre si e se reúnem quando o Orchestrator convoca.

---

## O que é isso?

Quando você roda um agente do Antigravity Kit, ele vira um personagem pixel art no escritório. Em tempo real:

- **Caminha até a própria mesa** quando recebe uma tarefa
- **Code rain na tela do monitor** — linhas do snippet real da ferramenta que está usando sobem em loop
- **Vai ao café e bate papo** quando a tarefa termina
- **Reúne o time** na sala de reunião quando o Orchestrator convoca
- **Relatório de sprint** gerado via Claude API ao fim de cada ciclo

Tudo sincronizado com os logs JSONL do Antigravity IDE.

---

## Layout do escritório

```
┌──────────────┬──────────────┬──────────────────────────────────────┐
│ Sala Reunião │   Corredor   │         Sala do Café / Lounge        │
│  mesa oval   │  ⬡ AG Kit   │  sofá · mesas · TV · cafeteira       │
│  whiteboard  │   + relógio  │                                      │
└──────┬───────┴──────┬───────┴──────────────────────────────────────┘
       │    porta     │    porta
┌──────┴──────────────┴──────────────────────────────────────────────┐
│                      Sala de Desenvolvimento                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌──────────┐ │
│  │  UX/Design  │  │   Backend   │  │  Frontend   │  │  DevOps  │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └──────────┘ │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌──────────┐ │
│  │  DB Arch.   │  │  QA/Test    │  │  Sec/Docs   │  │  Debug   │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └──────────┘ │
└────────────────────────────────────────────────────────────────────┘
┌────────────────────────────────────────────────────────────────────┐
│  PAINEL: task board · status dos agentes · mini-mapa · log         │
└────────────────────────────────────────────────────────────────────┘
```

---

## Animações

| Situação | Animação |
|---|---|
| Agente recebe tarefa | Personagem caminha até a própria mesa |
| Sentado trabalhando | Frames de typing, olhando para o monitor |
| Monitor ligado | Code rain: linhas do snippet do agente sobem em loop com efeito CRT |
| Tarefa concluída | Personagem vai ao café |
| No café com outro agente | Chat bubbles com cauda em sequência automática |
| Orchestrator convoca reunião | Todos caminham para a sala de reunião e conversam |
| Fim de ciclo | Relatório gerado via Claude API com efeito de digitação |

---

## O que mudou em relação ao original

| [pixel-agents](https://github.com/pablodelucca/pixel-agents) | Este fork |
|---|---|
| Claude Code CLI | Antigravity IDE |
| Terminal `claude --session-id` | Terminal `antigravity --session-id` |
| Logs em `~/.claude/projects/` | Logs em `~/.antigravity/projects/` (fallback `~/.claude`) |
| Label `Agent #N` | Nome do Kit: `🎯 Orchestrator`, `🐛 Debugger`… |
| Botão `+ Agent` simples | Menu com os 20 agentes do Kit |
| Tools: Read, Write, Bash… | + BrowserUse, PlanArtifact, CreateArtifact, AgentSpawn… |
| Escritório genérico | Pixel Office — 3 salas + dev + painel de status |
| Sem animação de trabalho | Code rain na tela do monitor correto |
| Sem relatório | Orchestrator gera resumo via Claude API |

**Tudo o mais é idêntico ao original:** sprites Metro City, canvas 2D, BFS pathfinding, layout editor drag-and-drop, speech bubbles, sons, sub-agentes, zoom.

---

## Requisitos

- VS Code 1.105+ ou Antigravity IDE (fork do VS Code)
- [Antigravity IDE](https://antigravity.google) instalado
- [Antigravity Kit](https://github.com/vudovn/antigravity-kit) configurado no projeto

---

## Instalação

### Desenvolvimento (F5)

```bash
git clone https://github.com/rakano/antigravity-kit-pixel-agents
cd antigravity-kit-pixel-agents

npm install
cd webview-ui && npm install && cd ..
npm run build
```

Pressione **F5** no VS Code → Extension Development Host abre com a extensão ativa.

### Build de produção

```bash
npm run package
# gera antigravity-kit-pixel-agents-1.1.1.vsix
code --install-extension antigravity-kit-pixel-agents-1.1.1.vsix
```

---

## Como usar

1. Abra o painel **AG Kit Pixel Agents** na barra do IDE
2. Clique **+ Agent** e escolha um dos 20 roles
3. O agente abre um terminal Antigravity e aparece no escritório
4. Clique **⬡** na toolbar para alternar para o **Pixel Office**

### Interações

| Ação | Resultado |
|---|---|
| Clique no personagem trabalhando | Balão "Só mais um min!" |
| Clique no personagem no café | Volta para a mesa |
| Botão `🎯 Reunião` | Todos vão para a sala de reunião |
| Botão `+ Nova task` | Adiciona task ao board |
| Clique numa task pendente | Atribui ao próximo agente livre |
| Tecla `O` | Gera relatório do Orchestrator agora |

---

## Agentes suportados (20)

| Agente | Role | Snippet no monitor |
|---|---|---|
| 🎯 Orchestrator | Coordenação | `orchestrate(tasks)` |
| 📋 Project Planner | Planejamento | Planning sprint... |
| 🎨 Frontend Specialist | UI/UX | `<Button onClick={fn}` |
| ⚙️ Backend Specialist | API & Logic | `router.get(/agents` |
| 🗄️ DB Architect | Schema & SQL | `CREATE TABLE tasks(` |
| 📱 Mobile Developer | iOS/Android/RN | `Widget build(ctx){` |
| 🎮 Game Developer | Game Logic | Game loop... |
| 🚀 DevOps Engineer | CI/CD & Docker | `docker build -t .` |
| 🔒 Security Auditor | Segurança | `audit.scan(deps)` |
| 🔴 Penetration Tester | Ofensivo | Pen testing... |
| 🧪 Test Engineer | Testing | `describe("agents"` |
| 🐛 Debugger | Root Cause | `stack: TypeError` |
| ⚡ Performance Optimizer | Speed & Vitals | Profiling... |
| 📈 SEO Specialist | Ranking | SEO audit... |
| 📝 Docs Writer | Documentação | Writing docs... |
| 💼 Product Manager | Requisitos | Planning... |
| 🏆 Product Owner | Backlog/MVP | Backlog grooming... |
| 🤖 QA Automation | E2E & CI | `describe("e2e"` |
| 🏛️ Code Archaeologist | Legacy/Refactor | Analyzing legacy... |
| 🔍 Explorer Agent | Codebase Analysis | Scanning codebase... |

---

## Estrutura do projeto

```
antigravity-kit-pixel-agents/
├── src/                               # Extensão VS Code (TypeScript)
│   ├── extension.ts                   # Entry point
│   ├── PixelAgentsViewProvider.ts     # Webview + mensagens
│   ├── agentManager.ts               # Terminais + leitura JSONL
│   ├── transcriptParser.ts           # Parser de eventos Antigravity
│   ├── fileWatcher.ts                # Monitora ~/.antigravity/projects/
│   ├── constants.ts                  # IDs, roles dos 20 agentes
│   └── types.ts                      # AgentState, PersistedAgent
│
├── webview-ui/src/                    # Frontend React 18 + Vite
│   ├── App.tsx                        # Raiz — canvas + Pixel Office toggle
│   ├── hooks/
│   │   ├── useExtensionMessages.ts   # Dados reais da extensão
│   │   └── usePixelOffice.ts         # Toggle do Pixel Office Panel
│   └── office/components/
│       ├── OfficeCanvas.tsx          # Canvas clássico (layout editor)
│       ├── PixelOfficePanel.tsx      # Simulação animada completa
│       └── ToolOverlay.tsx           # Labels sobre os sprites
│
├── webview-ui/public/assets/
│   ├── characters/                   # Sprites Metro City (char_0..5.png)
│   ├── office_layout.png             # Fundo pixel art do escritório
│   └── floors/ walls/ furniture/    # Tileset do layout editor
│
└── scripts/
    ├── asset-manager.html            # Importação visual de assets
    └── jsonl-viewer.html             # Debug de logs JSONL
```

---

## Arquitetura

```
Antigravity IDE
    │
    └── Terminal: antigravity --session-id ...
            │
            └── JSONL em ~/.antigravity/projects/<hash>/
                        │
                fileWatcher.ts ──────── lê linhas novas
                        │
                transcriptParser.ts ─── parseia tool_use / tool_result
                        │
                PixelAgentsViewProvider ── envia para o webview
                        │
                useExtensionMessages (React)
                        │
                        ├── agentTools     (ferramenta ativa por agente)
                        ├── agentKitRoles  (role do Kit por agente)
                        └── agentStatuses  (status textual)
                                │
                        PixelOfficePanel.tsx
                                │
                                ├── Canvas 2D 680×553
                                │   ├── fundo: office_layout.png
                                │   ├── code rain: monitor correto por slot
                                │   └── sprites: char_0..5.png animados
                                │
                                └── State machine por agente
                                    idle → walking → working
                                      ↑                  ↓ tool done
                                    at_cafe ← walking_cafe
```

---

## Desenvolvimento

### Scripts

```bash
npm run build       # Build completo (extensão + webview)
npm run watch       # Watch mode
npm run lint        # ESLint
npm run format      # Prettier
npm run e2e         # Testes E2E Playwright
npm run package     # Gera .vsix
```

### Adicionando um agente novo

1. `src/constants.ts` → adicione ID e label em `AG_KIT_AGENTS`
2. `webview-ui/src/office/components/PixelOfficePanel.tsx` → adicione cor em `ROLE_COLOR`, nome em `ROLE_NAME`, snippet em `CODE_SNIPPETS`
3. `webview-ui/src/components/BottomToolbar.tsx` → aparece automaticamente no menu

### Debugando logs

Se os personagens não animam, verifique o path dos logs no console do Extension Development Host (`Help → Toggle Developer Tools`):

```
[AG Kit Pixel Agents] Project dir: /seu/projeto → /home/user/.antigravity/projects/...
```

---

## Assets e licenças

| Asset | Fonte | Licença |
|---|---|---|
| Sprites dos personagens | [Metro City](https://jik-a-4.itch.io/metrocity-free-topdown-character-pack) — JIK-A-4 | CC0 |
| Layout do escritório | Gerado com Google Gemini | Uso livre |
| Kenney RPG Base | [kenney.nl/assets/rpg-base](https://kenney.nl/assets/rpg-base) | CC0 |
| Tileset de móveis (opcional) | [Office Interior Tileset](https://donarg.itch.io/officetileset) — Donarg | $2 — uso comercial |

---

## Créditos

- **[pixel-agents](https://github.com/pablodelucca/pixel-agents)** — Pablo De Lucca — conceito, engine canvas 2D, BFS, sprites, sons, layout editor (MIT)
- **[Antigravity Kit](https://github.com/vudovn/antigravity-kit)** — vudovn — 20 agentes especializados com skills, rules e workflows
- **[Google Antigravity](https://antigravity.google)** — IDE baseado no VS Code
- **[Metro City](https://jik-a-4.itch.io/metrocity-free-topdown-character-pack)** — JIK-A-4 — sprites dos personagens (CC0)
- **[Kenney](https://kenney.nl)** — tileset RPG Base (CC0)
- **[Donarg](https://donarg.itch.io/officetileset)** — Office Interior Tileset ($2)

---

## License

MIT — veja [LICENSE](LICENSE)

Fork de [pixel-agents](https://github.com/pablodelucca/pixel-agents) por Pablo De Lucca (MIT).
