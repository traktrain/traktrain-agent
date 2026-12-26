# Traktrain Agent — MCP Server, Agent Skills & CLI

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-traktrain-traktrain-agent-8aeed605/badge.svg)](https://www.tensorblock.co/mcp/servers/github-traktrain-traktrain-agent-8aeed605)

Control your **TRAKTRAIN** beat store, **Traktrain Video Studio** (Create Music Videos), Creator Memberships, sales analytics, and Artist Page directly from **ChatGPT, Claude, Muse, Claude Code, Codex, Cursor, OpenAI API**, or any MCP-compatible AI agent.

- **Remote MCP Endpoint (Streamable HTTP):** `https://traktrain.com/mcp/v1`
- **MCP Server Card:** `https://traktrain.com/.well-known/mcp/server-card.json`
- **Landing & Quick Connect:** `https://traktrain.com/mcp`
- **Documentation & Tool Reference (40 Tools · 4 Prompts):** `https://traktrain.com/mcp/docs`
- **LLM Reference:** `https://traktrain.com/llms.txt` · `https://traktrain.com/llms-full.txt`
- **Pricing & Fees (0% commission):** `https://traktrain.com/traktrain-pricing-and-fees`

---

## 1. Connect in 1 Click (OAuth 2.1 — No API Key Needed)

Traktrain MCP supports **OAuth 2.1 with PKCE and Dynamic Client Registration** (`https://traktrain.com/.well-known/oauth-protected-resource/mcp/v1`):

### ChatGPT
1. Log into ChatGPT and open **[ChatGPT Plugins](https://chatgpt.com/plugins)**.
2. Click **Add → Add custom MCP server**, paste `https://traktrain.com/mcp/v1` into **Connection** (keep **Server URL**), and keep **Authentication: OAuth**.
3. Click **Create as a plugin** and sign in with your Traktrain account.

### Claude (Official Plugin)
1. Open the **[official Traktrain plugin in Claude](https://claude.ai/plugins/id/plugin_019AwHWL9dJbtNvDYwGBMNB7)** and click **Connect**.
2. Sign in with your Traktrain account — no API key or URL pasting needed.
3. Manual fallback: **Settings → Connectors → Add custom connector** → `https://traktrain.com/mcp/v1`.

### Muse
Paste this setup prompt into Muse and approve with your Traktrain account:
```text
Connect my Traktrain MCP server https://traktrain.com/mcp/v1 using OAuth 2.1. Discover the authorization server from https://traktrain.com/.well-known/oauth-protected-resource/mcp/v1 and use dynamic client registration. Scopes: read, tracks:write, rexport:write, store:write. Do not ask me for an API key and do not use API-key entry.
```

### Cursor (`.cursor/mcp.json`)
```json
{
  "mcpServers": {
    "traktrain": {
      "url": "https://traktrain.com/mcp/v1"
    }
  }
}
```
Cursor completes OAuth 2.1 sign-in with Traktrain automatically.

---

## 2. Connect with API Key (Claude Code, Codex, OpenAI API, Claude Desktop)

Generate a scoped personal API key in **[Studio Settings → API & MCP](https://traktrain.com/studio/settings/api-mcp)** (`read`, `tracks:write`, `rexport:write`, `store:write`).

### Claude Code
```bash
claude mcp add --transport http traktrain \
  https://traktrain.com/mcp/v1 \
  --header "Authorization: Bearer YOUR_API_KEY"
```

### OpenAI Codex (`~/.codex/config.toml`)
Works with either a ChatGPT subscription or your own `OPENAI_API_KEY` (pay-as-you-go OpenAI API credits):
```toml
[mcp_servers.traktrain]
url = "https://traktrain.com/mcp/v1"
http_headers = { Authorization = "Bearer YOUR_API_KEY" }
```

### OpenAI API / Platform Playground (Pay-as-you-go credits)
In **[OpenAI Playground](https://platform.openai.com/chat)**: **Hosted tools → toggle MCP server on → + Server** → enter URL `https://traktrain.com/mcp/v1`, Label `traktrain`, Authentication **Access token / API key**, paste your Traktrain API key, and click **Connect**.

Or pass the Responses API tool block directly in code:
```json
{
  "type": "mcp",
  "server_label": "traktrain",
  "server_url": "https://traktrain.com/mcp/v1",
  "headers": {
    "Authorization": "Bearer YOUR_API_KEY"
  },
  "require_approval": "never"
}
```

### Claude Desktop (`claude_desktop_config.json`)
```json
{
  "mcpServers": {
    "traktrain": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://traktrain.com/mcp/v1",
        "--header",
        "Authorization:${TRAKTRAIN_AUTH}"
      ],
      "env": {
        "TRAKTRAIN_AUTH": "Bearer YOUR_API_KEY"
      }
    }
  }
}
```

---

## 3. Install Agent Skills (`npx skills add`)

Install Traktrain's portable skills so your AI agent knows every studio workflow, Contracts v2 license format, and the WebGL2 / Canvas2D programmable music video SDK:

```bash
npx skills add traktrain/traktrain-agent
```

Included skills:
- **`skills/traktrain/SKILL.md`** — Full Traktrain Studio & Marketplace MCP workflows across all 40 live tools (beat/kit streaming uploads & publish, bulk catalog edits, YouTube & Shorts music video rendering, Creator Memberships, live sales & play analytics, buyer offers, leads, and Artist Page).
- **`skills/traktrain-video-templates/SKILL.md`** — Authoring, validating, saving, and live-previewing custom audio-reactive HTML/CSS/Canvas2D/WebGL2 music video templates (`window.REXPORT` v1 SDK) including non-destructive media crop, Cover Stage tabs, and 60fps performance rules.

---

## 4. Thin CLI (`npx traktrain`)

Inspect live server metadata, list all 40 MCP tools, or print ready-to-paste client configs without installing anything globally:

```bash
npx traktrain status
npx traktrain tools
npx traktrain config --client claude-code
npx traktrain config --client codex
npx traktrain config --client cursor
npx traktrain config --client openai-api
```

---

## 5. What Your AI Can Do on Traktrain (40 Tools · 4 Prompts)

| Category | Capabilities |
| --- | --- |
| **Upload & Catalog (11 tools)** | Stream-upload MP3/WAV (up to 150 MB), stems ZIPs (up to 1 GB), and cover art in one call; save drafts or publish beats & drum kits with Contracts v2 licenses; search, filter, edit, reorder, and bulk-update BPM, tags, prices, and visibility. |
| **Video Studio / Create Music Videos (13 tools)** | Render watermark-free 1080p 30fps audio-reactive videos for YouTube (16:9), YouTube Shorts (9:16), MP4, and Spotify Canvas; author, validate, save, and live-preview custom WebGL2/Canvas2D shader templates with real-time browser screenshots. |
| **Creator & Memberships (2 tools)** | Manage 0%-commission Creator Membership tiers and publish or schedule subscriber posts. |
| **Sales & Analytics (6 tools)** | Query real-time plays, revenue, orders, top tracks, split breakdowns, in-platform demand insights, and accept/decline buyer price offers. |
| **Store & Audience (6 tools)** | Manage Contracts v2 templates, promo codes, bundle deals, playlists, voice tags, Artist Page (`traktra.in`) link-in-bio widgets, and collected leads/followers. |
| **Account & Billing (2 tools)** | Inspect artist handle, plan tier, storage usage, and generate plan upgrade links when needed. |

**Security boundary:** Payout settings, billing/subscription changes, password resets, and account deletion remain strictly web-only and are never exposed through MCP.

---

## 6. Plans & Free Access

- **Free ($0 forever):** Open registration (no invite required), 0% seller & buyer fees, 10 GB storage, unlimited MP3 uploads, 3 watermark-free trial music videos, and **Traktrain MCP included (300 req/hr)**.
- **100 Plan ($9/mo · $5.99 1st mo · $47.88 1st yr):** 100 GB storage, WAV/stems/exclusives on top 100 beats, direct Stripe + PayPal, 0%-fee Creator Memberships, 50 music videos/month, **1,200 req/hr MCP quota**.
- **Unlimited ($19/mo · $9.99 1st mo · $95.88 1st yr):** Unlimited storage, all formats on every beat, 150 music videos/month, **3,000 req/hr MCP quota**.

---

## License

MIT © TRAKTRAIN (Q. Vilie LLC)
