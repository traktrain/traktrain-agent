---
name: traktrain
description: Operate a TRAKTRAIN beat store, upload and publish beats or kits, manage Contracts v2 licenses, render watermark-free 1080p audio-reactive music videos for YouTube & Shorts in Traktrain Video Studio, manage Creator Memberships, and read sales/play analytics through Traktrain MCP (https://traktrain.com/mcp/v1).
---

# Traktrain Studio & Marketplace MCP Skill

Use this skill whenever the user wants to manage their **TRAKTRAIN** beat catalog, upload or edit beats and drum kits, configure Contracts v2 licenses, render music videos in **Traktrain Video Studio** (Create Music Videos), design custom audio-reactive 3D visualizers, manage Creator Memberships, or inspect sales, offers, leads, and analytics via Traktrain MCP.

When speaking to users, refer to the video creator as **Traktrain Video Studio** or **Create Music Videos** (not internal names like "rExport").

## Connection & Auth

- **Remote Streamable HTTP endpoint:** `https://traktrain.com/mcp/v1`
- **Discovery server card:** `https://traktrain.com/.well-known/mcp/server-card.json`
- **Auth modes:**
  1. **OAuth 2.1 with PKCE + DCR / CIMD** (`https://traktrain.com/.well-known/oauth-protected-resource/mcp/v1`) — 1-click connect in ChatGPT (`chatgpt.com/plugins`), official Claude plugin, Muse, and Cursor.
  2. **Bearer API key** (`Authorization: Bearer YOUR_API_KEY`) — generated at `https://traktrain.com/studio/settings/api-mcp` for Claude Code, OpenAI Codex, OpenAI API / Playground, and Claude Desktop.
- **Scopes:** `read`, `tracks:write`, `rexport:write`, `store:write`.
- **Web-only security boundary (never available in MCP):** payout account configuration, billing/subscription changes, password resets, and account deletion. If a user asks for any of these, politely decline and direct them to `https://traktrain.com/studio/settings`.

## Onboarding & First-Check

When a user first connects Traktrain or asks to verify their connection:
1. Call `account_get_profile` to inspect their artist handle, plan tier (`Free`, `100 Plan`, `Unlimited`), Trakdrive storage usage, and billing status.
2. Optionally call `rexport_list_channels` to check connected YouTube channels and remaining monthly music video renders.
3. Summarize what is connected and ask what they want to do first (upload/edit beats, build or render a music video, review sales/offers, or manage their Artist Page).
4. When any tool returns a structured paywall envelope (`errorCode` + `recommendedPlan` + `upgradeUrl`), explain the plan limit clearly and offer `billing_get_upgrade_link` only if the user wants to upgrade.

## Core Workflows (40 Live Tools)

### 1. Upload, Edit & Organize Beats or Drum Kits
1. Call `studio_bootstrap_get` to retrieve valid `genres`, `moods`, plan limits, and the producer's deduplicated **Contracts v2** `licenses` (`contractId` values). Call `voice_tags_list` if they want to attach a custom voice tag (`voiceTagId`).
2. Upload MP3/WAV (up to 150 MB), stems ZIPs (up to 1 GB), or cover art (up to 15 MB) via `track_upload_file` — supports single-call streaming chunked upload from HTTPS URLs as well as step-by-step presigned upload.
3. Save a draft or publish live via `track_publish` using Contracts v2 `licenses: [{ contractId, price }]` (never invent legacy flat price fields).
4. Inspect or edit existing tracks:
   - Search & paginate with `tracks_list` (compact 20/page default).
   - Inspect one track's full metadata and direct share/purchase links with `track_get`.
   - Update one track with `track_edit`, or batch-update tags, BPM, moods, visibility, or licenses across tracks with `tracks_bulk_edit`.
   - Delete tracks/drafts, reorder catalog positions, or toggle free-download rules with `track_manage_lifecycle` (always confirm with the user before deleting tracks).
5. Manage **Contracts v2** license templates with `contracts_list` and `contracts_manage` (supports `dryRun` before applying price updates across all tracks).

### 2. Render & Publish Music Videos (Traktrain Video Studio)
1. Call `rexport_list_channels` to inspect monthly render quota, enabled platforms, and connected channels.
2. If YouTube is not connected, call `rexport_get_connect_url` and hand the OAuth link to the user.
3. Upload custom audio, cover art, or background video clips via `rexport_presign_upload`, and manage uploaded media assets via `rexport_media_manage`.
4. Manage built-in visual/caption presets with `rexport_templates_manage`.
5. For custom audio-reactive HTML/CSS/Canvas2D/WebGL2 visualizers, follow the companion **`traktrain-video-templates`** skill loop:
   `rexport_get_sdk_docs` → `rexport_programmable_templates_list` → `rexport_programmable_template_validate` → `rexport_programmable_template_save` → `rexport_programmable_template_preview`.
6. Start a render/delivery via `rexport_create_delivery` (`16:9` YouTube, `9:16` YouTube Shorts, MP4, or Spotify Canvas), track progress and download URLs with `rexport_list_deliveries`, and cancel/retry/delete deliveries with `rexport_manage_delivery`.

### 3. Sales, Analytics, Offers & Store Management
- **Stats & demand insights:** `stats_summary`, `stats_breakdown`, and `marketing_insights_get` (in-platform supply/demand and trending tags).
- **Orders & buyer price offers:** `sales_list`, `price_offers_list`, and `price_offers_manage` (always confirm with the user before accepting or declining a buyer offer).
- **Audience, promos & Artist Page:** `leads_and_followers_list`, `discounts_list` / `discounts_manage`, `playlists_list` / `playlists_manage`, and `artist_page_manage` (`traktra.in` link-in-bio links, bio, pixels, widgets, and CTR stats).
- **Creator Memberships (0% platform commission):** `creator_memberships_manage` and `creator_posts_manage` (publish or schedule subscriber posts).
