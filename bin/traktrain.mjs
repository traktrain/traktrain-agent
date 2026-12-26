#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(__dirname, "..", "package.json"), "utf8"));
const CLI_VERSION = pkg.version || "1.0.0";

const SERVER_CARD_URL = "https://traktrain.com/.well-known/mcp/server-card.json";
const MCP_ENDPOINT = "https://traktrain.com/mcp/v1";
const API_KEY_SETTINGS_URL = "https://traktrain.com/studio/settings/api-mcp";

function printHelp() {
  console.log(`traktrain v${CLI_VERSION} — CLI helper for TRAKTRAIN MCP (${MCP_ENDPOINT})

Usage:
  traktrain status                  Check live Traktrain MCP endpoint & server card
  traktrain tools [--json]          List all live Traktrain MCP tools by category
  traktrain config [--client NAME]  Print MCP setup snippet (chatgpt|claude|muse|claude-code|codex|cursor|openai-api|claude-desktop|generic)
  traktrain --version               Print CLI version
  traktrain help                    Show this help message

Agent Skills:
  npx skills add traktrain/traktrain-agent

Docs: https://traktrain.com/mcp/docs
Keys: ${API_KEY_SETTINGS_URL}`);
}

async function fetchServerCard() {
  const res = await fetch(SERVER_CARD_URL, {
    headers: { Accept: "application/json", "User-Agent": "traktrain-cli/1.0.0" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch server card (${res.status} ${res.statusText})`);
  }
  return res.json();
}

async function cmdStatus() {
  const card = await fetchServerCard();
  console.log(`Server:   ${card.serverInfo?.title ?? "Traktrain MCP"} (${card.serverInfo?.name} v${card.serverInfo?.version})`);
  console.log(`Endpoint: ${card.transport?.endpoint ?? MCP_ENDPOINT} (${card.transport?.type ?? "streamable-http"})`);
  console.log(`Protocol: ${card.protocolVersion}`);
  console.log(`Tools:    ${Array.isArray(card.tools) ? card.tools.length : 0}`);
  console.log(`Auth:     OAuth 2.1 DCR (ChatGPT, Claude, Muse, Cursor) or Bearer API key`);
  console.log(`Keys URL: ${API_KEY_SETTINGS_URL}`);
}

async function cmdTools(asJson) {
  const card = await fetchServerCard();
  if (asJson) {
    console.log(JSON.stringify(card.tools ?? [], null, 2));
    return;
  }
  const byCategory = new Map();
  for (const cat of card.categories ?? []) {
    byCategory.set(cat.id, { label: cat.label, items: [] });
  }
  for (const tool of card.tools ?? []) {
    const bucket = byCategory.get(tool.category) ?? { label: tool.category, items: [] };
    bucket.items.push(tool);
    byCategory.set(tool.category, bucket);
  }
  for (const { label, items } of byCategory.values()) {
    if (!items.length) continue;
    console.log(`\n## ${label} (${items.length})`);
    for (const t of items) {
      console.log(`  - ${t.name} [${t.scope}] — ${t.description}`);
    }
  }
}

function cmdConfig(client) {
  const key = process.env.TRAKTRAIN_API_KEY || "YOUR_API_KEY";
  switch (client) {
    case "chatgpt":
      console.log(
        `ChatGPT Plugins (https://chatgpt.com/plugins):\n1. Click Add -> Add custom MCP server\n2. Paste ${MCP_ENDPOINT} in Connection (keep Server URL) and keep Authentication: OAuth\n3. Click Create as a plugin and sign in with Traktrain`,
      );
      break;
    case "claude":
      console.log(
        `Official Claude Plugin: https://claude.ai/plugins/id/plugin_019AwHWL9dJbtNvDYwGBMNB7\nManual connector URL: ${MCP_ENDPOINT}`,
      );
      break;
    case "muse":
      console.log(
        `Connect my Traktrain MCP server ${MCP_ENDPOINT} using OAuth 2.1. Discover the authorization server from https://traktrain.com/.well-known/oauth-protected-resource/mcp/v1 and use dynamic client registration. Scopes: read, tracks:write, rexport:write, store:write. Do not ask me for an API key and do not use API-key entry.`,
      );
      break;
    case "claude-code":
      console.log(
        `claude mcp add --transport http traktrain ${MCP_ENDPOINT} \\\n  --header "Authorization: Bearer ${key}"`,
      );
      break;
    case "codex":
      console.log(
        `[mcp_servers.traktrain]\nurl = "${MCP_ENDPOINT}"\nhttp_headers = { Authorization = "Bearer ${key}" }`,
      );
      break;
    case "cursor":
      console.log(
        JSON.stringify(
          {
            mcpServers: {
              traktrain: {
                url: MCP_ENDPOINT,
              },
            },
          },
          null,
          2,
        ),
      );
      break;
    case "openai-api":
      console.log(
        JSON.stringify(
          {
            type: "mcp",
            server_label: "traktrain",
            server_url: MCP_ENDPOINT,
            headers: {
              Authorization: `Bearer ${key}`,
            },
            require_approval: "never",
          },
          null,
          2,
        ),
      );
      break;
    case "claude-desktop":
      console.log(
        JSON.stringify(
          {
            mcpServers: {
              traktrain: {
                command: "npx",
                args: [
                  "-y",
                  "mcp-remote",
                  MCP_ENDPOINT,
                  "--header",
                  "Authorization:${TRAKTRAIN_AUTH}",
                ],
                env: {
                  TRAKTRAIN_AUTH: `Bearer ${key}`,
                },
              },
            },
          },
          null,
          2,
        ),
      );
      break;
    case "generic":
    default:
      console.log(
        JSON.stringify(
          {
            mcpServers: {
              traktrain: {
                url: MCP_ENDPOINT,
                headers: {
                  Authorization: `Bearer ${key}`,
                },
              },
            },
          },
          null,
          2,
        ),
      );
      break;
  }
}

const args = process.argv.slice(2);
const cmd = args[0] || "help";

try {
  if (cmd === "--version" || cmd === "-v" || cmd === "version") {
    console.log(CLI_VERSION);
  } else if (cmd === "--help" || cmd === "-h" || cmd === "help") {
    printHelp();
  } else if (cmd === "status") {
    await cmdStatus();
  } else if (cmd === "tools") {
    await cmdTools(args.includes("--json"));
  } else if (cmd === "config") {
    const idx = args.indexOf("--client");
    const client = idx >= 0 ? args[idx + 1] : "generic";
    cmdConfig(client);
  } else {
    console.error(`Unknown command: ${cmd}\n`);
    printHelp();
    process.exit(1);
  }
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}
