# @kanoobi/mcp-server

**Official KANOOBI AI Connector** (Phase 1, public and read-only).

KANOOBI is Africa's hosting platform for launching websites built with AI. This Model Context Protocol (MCP) server lets AI assistants such as Claude, ChatGPT, Cursor, VS Code, Windsurf and Grok Bot help people in Africa take a logo and website built with AI live on their own domain:

- check live domain availability (.co.za, .africa, .com and more) with KANOOBI prices in ZAR excl. VAT
- match a project to the right KANOOBI hosting plan
- package a logo, brand colours, domain and pages into a **Logo-to-Live Launch Bundle**
- get step-by-step deployment guides for ChatGPT, Claude, Lovable, Bolt, v0, Cursor, Canva, Grok, Gemini and WordPress on a phone

No API keys, accounts or credentials are needed. The server never reads billing data, passwords or private files.

- Remote endpoint (Streamable HTTP): **https://kanoobi.com/mcp**
- Website: https://kanoobi.com
- Source code: https://github.com/kanoobihosting/kanoobi-mcp-server
- Support: hello@kanoobi.com

## Tools

| Tool | What it does |
| --- | --- |
| `check_domain_availability` | Live availability via the same lookup that powers the kanoobi.com domain search (RDAP / DNS / registry), with registration and renewal prices in ZAR excl. VAT and a direct registration link. |
| `recommend_kanoobi_plan` | Matches country + site type (`static_ai_html`, `wordpress_ai`, `woocommerce_store`, `phone_first_business`, `agency_multisite`) to a KANOOBI plan, with optional budget, email and design add-ons, VAT note and order link. |
| `create_logo_to_live_bundle` | Builds a structured Logo-to-Live Launch Bundle (JSON) with phone and desktop launch checklists, checkout link and the website brief link. |
| `get_ai_deployment_guide` | Step-by-step deployment instructions for `chatgpt`, `claude`, `lovable`, `bolt`, `v0`, `cursor`, `canva`, `grok`, `gemini` or `phone_wordpress`, linking to the full guide on kanoobi.com. |
| `get_kanoobi_pricing_and_vat` | Full pricing table in ZAR excl. VAT, VAT country rules, server location, month-to-month policy and support details. |

## Pricing shown by the tools (ZAR, excl. VAT)

| KANOOBI service | Price (excl. VAT) |
| --- | --- |
| Starter Hosting | R75/mo |
| WordPress AI-Ready | R99/mo |
| Business & WooCommerce | R199/mo |
| Agency / Multi-Site | R499/mo |
| Business Email | from R49/mo |
| Monthly WordPress Design | R299/mo |
| .co.za domain | R97 once-off, renewal R121/yr |
| .africa domain | R230 once-off, renewal R315/yr |
| .com domain | R308 once-off, renewal R330/yr |

15% South African VAT is added at checkout for South African billing addresses only. Qualifying clients in the rest of Africa are charged 0% SA VAT (zero-rated export, subject to non-resident verification). Plans are month-to-month, cancel at any time.

## Use the remote server (no install)

Remote URL: `https://kanoobi.com/mcp`

- **Cursor** (`.cursor/mcp.json`):
  ```json
  { "mcpServers": { "kanoobi": { "url": "https://kanoobi.com/mcp" } } }
  ```
- **VS Code** (`.vscode/mcp.json`):
  ```json
  { "servers": { "kanoobi": { "type": "http", "url": "https://kanoobi.com/mcp" } } }
  ```
- **Windsurf** (`~/.codeium/windsurf/mcp_config.json`):
  ```json
  { "mcpServers": { "kanoobi": { "serverUrl": "https://kanoobi.com/mcp" } } }
  ```
- **Claude Desktop** (via the `mcp-remote` bridge):
  ```json
  { "mcpServers": { "kanoobi": { "command": "npx", "args": ["-y", "mcp-remote", "https://kanoobi.com/mcp"] } } }
  ```
- **ChatGPT**: in developer mode, add a custom connector/app with the MCP server URL `https://kanoobi.com/mcp`.
- **Grok Bot**: add a custom MCP connector with the server URL `https://kanoobi.com/mcp`.

Open `https://kanoobi.com/mcp` in a browser or with `curl` to see connection info. Send JSON-RPC 2.0 requests with `POST`.

## Use the local package (stdio)

Requires Node.js 18 or newer.

**Claude Desktop** (`claude_desktop_config.json`):
```json
{ "mcpServers": { "kanoobi": { "command": "npx", "args": ["-y", "@kanoobi/mcp-server"] } } }
```

**Cursor** (`.cursor/mcp.json`):
```json
{ "mcpServers": { "kanoobi": { "command": "npx", "args": ["-y", "@kanoobi/mcp-server"] } } }
```

**VS Code** (`.vscode/mcp.json`):
```json
{ "servers": { "kanoobi": { "type": "stdio", "command": "npx", "args": ["-y", "@kanoobi/mcp-server"] } } }
```

**Windsurf** (`~/.codeium/windsurf/mcp_config.json`):
```json
{ "mcpServers": { "kanoobi": { "command": "npx", "args": ["-y", "@kanoobi/mcp-server"] } } }
```

**ChatGPT / other MCP clients**: add a stdio server with command `npx` and arguments `-y @kanoobi/mcp-server`, or connect to the remote URL above.

## Example

```bash
curl -s https://kanoobi.com/mcp -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"check_domain_availability","arguments":{"domain":"yourbusiness.co.za"}}}'
```

## Development

```bash
npm install
npm run build
npm test
```

`npm test` starts the stdio server and checks `initialize`, `tools/list` and all 5 `tools/call` responses.

The remote endpoint implementation lives in `remote/mcp-handler.php` (deployed as the extensionless file `/mcp` on kanoobi.com).

## Roadmap

Phase 2 (after payments and domain registration are fully live): one-prompt deploy using a scoped deploy key from the KANOOBI ClientZone, with no access to billing, cards or passwords.

## License

MIT. See [LICENSE](LICENSE).
