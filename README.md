# Telegram Cloudflare Worker Bot

A production-ready Cloudflare Worker template for a Telegram bot — minimal, modular, and built for maintainability.  
This repository uses modern ES modules, Wrangler for local dev and deploy, and a small command/module architecture so each command lives in its own class and is easy to test.

Author: JalalJaleh  
License: MIT

---

## Highlights

- Lightweight Cloudflare Worker (Node-compat) structure
- Modular command classes: each command implements full lifecycle (fetch -> format -> send)
- Centralized, small `TelegramClient` for Telegram HTTP actions and safe Markdown handling
- Ready-to-use commands: start, help, version, changelog, toplist, featuredVideos, leaderboardAll, topByCoins, coinboard
- Send plain text by default for complex payloads (avoids MarkdownV2 escape errors)
- Wrangler v4-friendly config and development commands
