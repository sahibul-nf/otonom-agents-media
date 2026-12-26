# Otonom Media

**A local-first content studio for one person: turn a source into short clips and posts, review them, then schedule.**

A Python media engine does the production work, a Next.js dashboard is where you review it, and AI agents can drive parts of the flow through MCP.

[MIT](LICENSE) · [Docs index](docs/README.md) · [How to run](docs/how-to-run.md) · [Changelog](CHANGELOG.md)

![Home screen of the dashboard, showing clips waiting for review](docs/images/home.png)

## Why I built it

I run my own content channels and was using Opus Clip and NotebookLM to produce for them. The accounts were still small, so I wanted to stop paying for a clipping tool, produce faster and do less by hand.

It started as text automation (`techtalk-autonomous/`) and grew into this engine and dashboard. It is a personal project and a portfolio piece showing AI agent integration. It is **not a hosted product**, and wider demand for it has not been tested.

## What it does

```mermaid
flowchart LR
  S[YouTube link, chat or topic] --> E[Media engine]
  A[AI agents via MCP] --> E
  E --> R[Review]
  R --> C[Schedule]
  C --> D[Postiz, or publisher worker with native connectors]
```

| Area | In this repo |
|------|--------------|
| **Clips** | Find candidates in a YouTube video, pick which to render, add captions and templates |
| **Posts** | Text, still image, carousel, short and long-form packages ([formats](docs/FORMATS.md)) |
| **Review** | Approve or skip, edit clips and captions |
| **Publishing** | Schedule to Telegram, YouTube, Facebook and Instagram through your own accounts. TikTok is not supported |
| **Brand** | Starter presets in `brand-pack/`, or describe a look in Brand Builder |
| **Agents** | MCP server for content packages, topic proposals, long-video ingest and the review queue |

![Create screen with the form for a new clip batch](docs/images/create.png)

## Before you connect accounts: what can publish on its own

Clips are **not** always held for manual approval. Each workspace has an autonomy mode:

| Mode | What happens to a clip that passes the quality checks |
|------|--------------------------------------------------------|
| `off` | Waits for you |
| `assisted` (**default**) | Scheduled automatically if you have not acted within 12 hours |
| `full` | Scheduled right away |

If you want to approve everything yourself, set the mode to `off` (Channels → autonomy) before connecting a publishing account. Once scheduled, a clip goes out without another confirmation: it is handed to Postiz if you use it, or sent by the publisher worker (`publish-due`, or the PM2 app below).

## Quick start

Requires **Node 20+** and **Python 3.11+**.

```bash
git clone https://github.com/sahibul-nf/otonom-agents-media.git
cd otonom-agents-media
git checkout dev                 # integration branch
cp .env.example .env.local       # never commit real keys

python3 -m venv media-engine/.venv
source media-engine/.venv/bin/activate
pip install -r media-engine/requirements-dev.txt

cd apps/dashboard && npm install && cd ../..
MEDIA_ENGINE_PYTHON="$PWD/media-engine/.venv/bin/python" npm run dev
```

- Dashboard: <http://127.0.0.1:3100>
- Engine API: <http://127.0.0.1:8765>
- Health check: `npm run health`

Rendering video also needs `ffmpeg` on your PATH. LLM keys or a local agent CLI are set up in the dashboard ([connectors](docs/LLM_CONNECTORS.md), [secrets](docs/SECRETS.md)).

### Look around without the engine (Demo Mode)

A read-only dashboard with fictional sample data. Actions are disabled, there is no video preview and the clip editor is empty.

```bash
cd apps/dashboard
npm install
NEXT_PUBLIC_DEMO_MODE=1 npm run dev:next
```

`netlify.toml` builds this mode for a static preview.

## Use it from an AI agent (MCP)

MCP is a standard way for AI agents to call tools.

```bash
cd media-engine && source .venv/bin/activate
PYTHONPATH=. python3 -m media_engine.otonom_mcp
```

Example client config: [docs/otonom-mcp.cursor.example.json](docs/otonom-mcp.cursor.example.json).

## Tests

```bash
source media-engine/.venv/bin/activate
(cd media-engine && PYTHONPATH=. python3 -m unittest discover -s tests -p 'test_*.py')
(cd apps/dashboard && npm test && npm run lint && npm run build)
```

The engine suite takes a few minutes.

## Project layout

| Path | Role |
|------|------|
| `media-engine/` | Python engine: review API, clip and explainer rendering, publishing, MCP ([readme](media-engine/README.md)) |
| `apps/dashboard/` | Next.js review and operations UI |
| `brand-pack/` | Starter brand presets (`techtalk`, `personal`, `blank`) |
| `techtalk-autonomous/` | Earlier text automation, kept for reference |
| `docs/` | Product and operations notes ([index](docs/README.md)) |

## Limits

- Runs on your own machine. There is no hosted version, user accounts or multi-tenant setup ([checklist](docs/saas-readiness.md)).
- You bring your own API keys and publishing accounts.
- You are responsible for having the right to reuse any source video.

## Running it as a service

The long-running setup on a Mac uses PM2 on the `main` branch: API, dashboard, health monitor, publisher and channel watcher. See [docs/local-ops.md](docs/local-ops.md).

## Contributing

Pull requests target `dev`. See [CONTRIBUTING.md](CONTRIBUTING.md), [AGENTS.md](AGENTS.md) and [SECURITY.md](SECURITY.md).

Released under [MIT](LICENSE).
