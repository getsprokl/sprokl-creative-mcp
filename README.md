# Sprokl Creative MCP (`sprokl-creative-mcp`)

> **Local-first, open-source MCP server & CLI for ecommerce video ad planning.**  
> Draft briefs, marketing angles, 3-second hooks, beat-by-beat scripts, creative variation matrices, and Meta/TikTok compliance checks directly inside **Claude Desktop, Grok Build, Claude Code, Codex, or any MCP client**—with **zero API keys and zero credit spend**.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](https://nodejs.org)
[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/getsprokl/sprokl-creative-mcp)
[![getsprokl/sprokl-creative-mcp MCP server](https://glama.ai/mcp/servers/getsprokl/sprokl-creative-mcp/badges/score.svg)](https://glama.ai/mcp/servers/getsprokl/sprokl-creative-mcp)
[![M8ven Score](https://m8ven.ai/badge/mcp/getsprokl-sprokl-creative-mcp-sfzhex?v=a369b9169c6a1cff22d9412f7e95f7a9)](https://m8ven.ai/mcp/getsprokl-sprokl-creative-mcp-sfzhex?s=readme)

Official setup page & video production workspace: **[https://getsprokl.com/mcp](https://getsprokl.com/mcp)**  
Developer docs on ReadMe: **[https://sprokl.readme.io/docs/getting-started](https://sprokl.readme.io/docs/getting-started)**

---

## Why Local-First Planning?

Most ecommerce ad waste happens *before* rendering starts—weak 0–3s hooks, vague messaging angles, mismatched pacing, or ad policy rejections on Meta and TikTok.

`sprokl-creative-mcp` separates **creative pre-production** from **paid rendering**:

- **Runs 100% locally over `stdio`** — no Sprokl API key, no account sign-in, no cloud calls, and no data sent to external servers.
- **Structured ecommerce frameworks** — deterministic word budgets, beat timestamps, single-variable variation matrices, and pre-flight Meta/TikTok compliance checks.
- **Clean handoff to production** — when your brief and script are locked, export a ready-to-paste handoff payload into [Sprokl](https://getsprokl.com) to generate real product images or render vertical video ads (new accounts include 10 free credits).

---

## Quick Start (MCP Clients)

Add the following configuration to your MCP client. No environment variables or API keys required.

### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "sprokl-creative": {
      "command": "npx",
      "args": ["-y", "sprokl-creative-mcp"]
    }
  }
}
```

### Grok Build (CLI / `~/.grok/config.toml`, also compatible with `.cursor/mcp.json`)

```bash
grok mcp add sprokl-creative -- npx -y sprokl-creative-mcp
```

Or add to `~/.grok/config.toml`:

```toml
[mcp_servers.sprokl-creative]
command = "npx"
args = ["-y", "sprokl-creative-mcp"]
```

### Claude Code

```bash
claude mcp add sprokl-creative -- npx -y sprokl-creative-mcp
```

### OpenAI Codex CLI (`~/.codex/config.toml`)

```toml
[mcp_servers.sprokl-creative]
command = "npx"
args = ["-y", "sprokl-creative-mcp"]
```

---

## Included Tools (7)

| Tool | What it does |
|---|---|
| `build_ad_brief` | Creates a 5-line ecommerce ad brief (audience, situation, promise, proof, next action), messaging pillars, word budget, and platform pacing specs. |
| `generate_marketing_angles` | Generates 2–5 contrasting creative angles (`problem_solution`, `mechanism_demo`, `comparison`, `social_proof`, `offer_urgency`) with visual proof ideas. |
| `generate_video_hooks` | Outputs 3–10 thumb-stopping 0–3s hooks with spoken line, visual action, and on-screen text for TikTok, Meta Reels, YouTube Shorts, or UGC. |
| `write_ad_script` | Drafts a timestamped beat-by-beat short-form script (Hook, Problem, Proof, Secondary Benefit, CTA) calibrated to target runtime and word budget. |
| `plan_creative_variations` | Builds a single-variable A/B testing matrix (Control vs. Challengers across Hook, Angle, or Visual Format). |
| `review_ad_compliance` | Audits draft scripts for common Meta, TikTok, and YouTube ecommerce policy triggers (medical/cure claims, personal attributes, absolute guarantees, fake urgency, before/after risks) with safer rewrites. |
| `export_to_sprokl` | Packages your approved brief, hook, and script into a ready-to-paste handoff payload and direct links to Sprokl workflows (`url_to_video`, `ad_clone`, `product_images`, `ad_script_generator`). |

## Included Prompts (3) & Resources (2)

- **Prompts**:
  - `plan-tiktok-ad-campaign` — End-to-end guided workflow from product context to compliance-checked script, test matrix, and Sprokl handoff.
  - `audit-and-fix-ad-script` — Compliance review + safer rewrites + 3 upgraded 0–3s hooks.
  - `prepare-ad-clone-brief` — Structure a reference-ad adaptation brief for Sprokl Ad Clone.
- **Resources**:
  - `sprokl://guides/workflow` — Planning-to-production guide.
  - `sprokl://guides/compliance-cheatsheet` — Quick paid social ecommerce compliance reference.

---

## Standalone CLI Usage

You can also run every planning engine directly from your terminal without an MCP client:

```bash
# Show all commands
npx -y -p sprokl-creative-mcp sprokl-creative --help

# Build an ad brief from a JSON product file
npx -y -p sprokl-creative-mcp sprokl-creative brief --input examples/product-input.json

# Generate 5 TikTok hooks
npx -y -p sprokl-creative-mcp sprokl-creative hooks --input examples/product-input.json --count 5

# Audit ad copy for Meta/TikTok compliance triggers
npx -y -p sprokl-creative-mcp sprokl-creative review --script "100% guaranteed overnight results to cure your acne!" --category skincare
```

---

## Example Prompts to Try in Claude or Grok Build

1. *"Use sprokl-creative to build an ad brief, 3 contrasting angles, and 6 TikTok hooks for a $38 40oz insulated tumbler that fits standard car cup holders."*
2. *"Write a 22-second UGC script using the Skeptic Confession hook, then run `review_ad_compliance` for Meta and TikTok."*
3. *"Build a 6-variant hook testing matrix and export the winning brief to Sprokl URL to Video."*

---

## From Local Planning to Rendered Video Ads

`sprokl-creative-mcp` handles planning locally for free. When you are ready to produce visual assets or render video ads, move your brief to **[Sprokl](https://getsprokl.com)**:

- **[Free AI Ad Script Generator](https://getsprokl.com/tools/ad-script-generator)** — Browser tool with URL extraction, no sign-up required.
- **[AI Product Image Generator](https://getsprokl.com/tools/product-images)** — Turn one product photo into studio hero, close-up, lifestyle, and how-to-use images.
- **[URL to Video](https://getsprokl.com/features/ai-video-ad-generator)** — Generate vertical video ad variations with voiceover, captions, and music.
- **[Ad Clone](https://getsprokl.com/features/ad-clone)** — Adapt proven reference ad pacing around your own product and claims.

---

## Development

```bash
npm install
npm run typecheck
npm run build
npm test
```

## Privacy & Security

- **Offline & Local**: All 7 tools run locally inside your Node.js process over `stdio`.
- **No Telemetry / No Credentials**: Does not collect product data, read environment secrets, or make outbound network requests.
- **Compliance Disclaimer**: `review_ad_compliance` is an automated pre-flight checklist based on common paid social guardrails, not legal advice. Always verify claims against current Meta, TikTok, and YouTube policies before running paid traffic.

## License

MIT © [Sprokl](https://getsprokl.com)
