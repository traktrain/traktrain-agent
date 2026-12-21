# Traktrain Agent — MCP Server, Agent Skills & CLI

Control your **TRAKTRAIN** beat store, music video studio (rExport), Creator Memberships, sales analytics, and Artist Page directly from **ChatGPT, Claude, Cursor, OpenAI Codex, Windsurf**, or any MCP-compatible AI agent.

- **Remote MCP Endpoint (Streamable HTTP):** `https://traktrain.com/mcp/v1`
- **MCP Server Card:** `https://traktrain.com/.well-known/mcp/server-card.json`
- **Documentation & Tool Reference:** `https://traktrain.com/mcp/docs`
- **LLM Reference:** `https://traktrain.com/llms.txt` · `https://traktrain.com/llms-full.txt`
- **Pricing & Fees (0% commission):** `https://traktrain.com/traktrain-pricing-and-fees`

---

## 1. Connect in 1 Click (ChatGPT & Claude.ai — OAuth 2.1)

Traktrain MCP supports **OAuth 2.1 with PKCE and Dynamic Client Registration**:

- **Claude.ai / Claude Desktop:** Settings → Connectors → Add custom connector → enter `https://traktrain.com/mcp/v1` and authorize with your Traktrain account.
- **ChatGPT:** Plugins / Connectors → Add custom MCP server → enter `https://traktrain.com/mcp/v1` and sign in.

No manual API key copying required.

---

## 2. Connect with API Key (Claude Code, Cursor, Codex, Windsurf)

Generate a scoped API key (`trk_live_...`) in **[Studio Settings → API & MCP](https://traktrain.com/studio/settings/api-mcp)** (`read`, `tracks:write`, `rexport:write`, `store:write`).

### Claude Code
```bash
claude mcp add --transport http traktrain https://traktrain.com/mcp/v1 \
  --header "Authorization: Bearer trk_live_YOUR_API_KEY"
```

### Cursor / Windsurf / Generic Remote MCP JSON
```json
{
  "mcpServers": {
    "traktrain": {
      "url": "https://traktrain.com/mcp/v1",
      "headers": {
        "Authorization": "Bearer trk_live_YOUR_API_KEY"
      }
    }
  }
}
```

### OpenAI Codex (`~/.codex/config.toml`)
```toml
[mcp_servers.traktrain]
url = "https://traktrain.com/mcp/v1"
bearer_token_env_var = "TRAKTRAIN_API_KEY"
```

---

## 3. Install Agent Skills (`npx skills add`)

Install Traktrain's portable skills so your AI agent knows every studio workflow, Contracts v2 license format, and the WebGL2 / Canvas2D programmable music video SDK:

```bash
npx skills add traktrain/traktrain-agent
```

Included skills:
- **`skills/traktrain/SKILL.md`** — Full Traktrain Studio & Marketplace MCP workflows (beat/kit upload & publish, bulk catalog edits, YouTube & Shorts music video rendering, Creator Memberships, sales & ClickHouse analytics, buyer offers, leads, and Artist Page).
- **`skills/traktrain-video-templates/SKILL.md`** — Authoring, validating, saving, and live-previewing custom audio-reactive HTML/CSS/Canvas2D/WebGL2 music video templates (`window.REXPORT` v1 SDK).

---

## 4. Thin CLI (`npx traktrain`)

Inspect live server metadata, list available MCP tools, or print ready-to-paste client configs without installing anything globally:

```bash
npx traktrain status
npx traktrain tools
npx traktrain config --client claude-code
npx traktrain config --client cursor
npx traktrain config --client codex
```

---

## 5. What Your AI Can Do on Traktrain

| Category | Capabilities |
| --- | --- |
| **Upload & Catalog** | Upload MP3, WAV, stems ZIPs, and cover art; save drafts or publish beats & drum kits with Contracts v2 licenses; search, filter, edit, and bulk-update BPM, tags, prices, and visibility. |
| **Create Music Videos (rExport)** | Render watermark-free 1080p 30fps audio-reactive videos for YouTube (16:9), YouTube Shorts (9:16), MP4, and Spotify Canvas; generate & live-preview custom WebGL2/Canvas2D shader templates. |
| **Creator & Memberships** | Manage 0%-commission Creator Membership tiers and publish or schedule subscriber posts. |
| **Sales & Analytics** | Query real-time plays, revenue, orders, top tracks, split breakdowns, and accept/decline buyer price offers. |
| **Store & Audience** | Manage promo codes, bundles, playlists, voice tags, Artist Page (`traktra.in`) link-in-bio widgets, and view collected leads/followers. |

**Security boundary:** Payout settings, billing/subscription changes, password resets, and account deletion remain strictly web-only and are never exposed through MCP.

---

## 6. Plans & Free Access

- **Free ($0 forever):** Open registration (no invite required), 0% seller & buyer fees, 10 GB storage, unlimited MP3 uploads, 3 watermark-free trial music videos, and **Traktrain MCP included (300 req/hr)**.
- **100 Plan ($9/mo · $5.99 1st mo · $47.88 1st yr):** 100 GB storage, WAV/stems/exclusives on top 100 beats, direct Stripe + PayPal, 0%-fee Creator Memberships, 50 music video bundles/month.
- **Unlimited ($19/mo · $9.99 1st mo · $95.88 1st yr):** Unlimited storage, all formats on every beat, 150 music video bundles/month.

---

## License

MIT © TRAKTRAIN (Q. Vilie LLC)
