---
name: traktrain
description: Operate a TRAKTRAIN beat store, upload and publish beats or kits, render watermark-free 1080p music videos for YouTube & Shorts, manage Creator Memberships, and read sales/play analytics through Traktrain MCP (https://traktrain.com/mcp/v1).
---

# Traktrain Studio & Marketplace MCP Skill

Use this skill whenever the user wants to manage their **TRAKTRAIN** catalog, upload beats/kits, publish music videos, create custom audio-reactive video templates, manage Creator Memberships, or inspect sales, offers, leads, and analytics via Traktrain MCP.

## Connection & Auth

- **Remote Streamable HTTP endpoint:** `https://traktrain.com/mcp/v1`
- **Discovery server card:** `https://traktrain.com/.well-known/mcp/server-card.json`
- **Auth modes:**
  1. **OAuth 2.1 with PKCE + DCR** (`https://traktrain.com/.well-known/oauth-protected-resource`) — 1-click connect in ChatGPT and Claude.ai.
  2. **Bearer API key** (`Authorization: Bearer trk_live_...`) — generated at `https://traktrain.com/studio/settings/api-mcp`.
- **Scopes:** `read`, `tracks:write`, `rexport:write`, `store:write`.
- **Web-only actions (never available in MCP):** payout account configuration, billing changes, password resets, account deletion.

## Core Workflows

### 1. First-Check / Account & Limits
1. Call `account_get_profile` to inspect the producer's handle, plan tier (`Free`, `100 Plan`, `Unlimited`), storage usage, and rExport monthly quota before attempting plan-gated writes.
2. When any tool returns a structured paywall envelope (`errorCode` + `recommendedPlan` + `upgradeUrl`), report the exact limit clearly and offer `billing_get_upgrade_link` if the user asks to upgrade.

### 2. Upload & Publish a Beat or Drum Kit
1. Call `studio_bootstrap_get` to retrieve valid `genres`, `moods`, plan limits, and the user's deduplicated **Contracts v2** `licenses` (`contractId` values).
2. Upload audio/cover files via `track_upload_file` (HTTPS URL up to 60 MB or direct presigned upload flow).
3. Save draft or publish live via `track_publish` using Contracts v2 `licenses: [{ contractId, price }]` (never invent legacy flat price fields).
4. For bulk metadata updates across existing beats (BPM, tags, visibility, licenses), use `tracks_list` → `tracks_bulk_edit`.

### 3. Render & Publish Music Videos (rExport)
1. Call `rexport_list_channels` to inspect connected YouTube channels, enabled formats, and remaining monthly renders.
2. If YouTube is not connected, call `rexport_get_connect_url` and hand the OAuth link to the user.
3. For standard templates or caption presets, use `rexport_templates_manage` and `rexport_create_delivery` (`16:9` YouTube, `9:16` YouTube Shorts, MP4, or Spotify Canvas).
4. For custom audio-reactive HTML/CSS/Canvas2D/WebGL2 templates, load the companion **`traktrain-video-templates`** skill and follow the `rexport_get_sdk_docs → rexport_programmable_template_validate → rexport_programmable_template_save → rexport_programmable_template_preview` loop.
5. Poll `rexport_list_deliveries` for render completion and MP4 download URLs.

### 4. Sales, Analytics, Offers & Store Management
- **Stats & trends:** `stats_summary`, `stats_breakdown`, `marketing_insights_get` (in-platform demand insights).
- **Orders & buyer offers:** `sales_list`, `price_offers_list`, `price_offers_manage` (always confirm with the user before accepting or declining a buyer offer).
- **Audience & store:** `leads_and_followers_list`, `discounts_list` / `discounts_manage`, `playlists_list` / `playlists_manage`, `artist_page_manage` (`traktra.in` link-in-bio).
- **Creator Memberships (0% fee):** `creator_memberships_manage`, `creator_posts_manage`.
