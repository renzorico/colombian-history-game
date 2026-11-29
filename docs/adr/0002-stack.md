# 0002 — Stack: Astro, Cloudflare Pages, local-first progress, Supabase

- **Status:** accepted (licence and free-plan terms still to verify in Phase 0, Pass C: `docs/licencias.md`)
- **Date:** 2026-11-29
- **Author:** Claude Code, Opus 5.5
- **Reviewed by:** qwen3:14b and gpt-oss-20b, provisional, as part of the MASTERPLAN reviews; approved by Renzo on 2026-11-29

## Context

Constraints (MASTERPLAN §7): runs on low-end school devices and weak connections; every tool free and licensed for commercial use (§7.0); simple to review by agents; open to anyone with no account, plus classes for schools.

## Options

| Option | For | Against |
|---|---|---|
| Next.js on Vercel | Renzo's usual stack | Vercel Hobby is non-commercial; more client JS than needed |
| Vite + React SPA | Simple | No static page per ficha (weak sharing and indexing); everything is JS |
| **Astro + React islands on Cloudflare Pages** | Static HTML per ficha, JS only where interactive (map, retos); commercial use allowed on the free plan | Less familiar; two rendering models (static + islands) |
| SvelteKit | Small bundles | Smaller ecosystem for the map tooling; less familiar |

Accounts: Supabase (free plan, Apache 2.0, self-hostable) vs. Cloudflare D1 + custom auth (more code to own) vs. no accounts at all (no classes).

## Decision

- **Astro + TypeScript strict**, React islands for the map (MapLibre GL JS) and the retos.
- **Cloudflare Pages** for hosting (static output).
- **Local-first progress** (IndexedDB) with export/import; the game works with no account and no backend.
- **Supabase** only for accounts, classes and sync (Phase 3).
- Content compiled from `content/` to static JSON per era at build time.

## Consequences

- Explorers never depend on the backend; a Supabase outage or free-plan pause does not break the game.
- Supabase free-plan limits only affect classes and sync; exit plan is self-hosting Supabase.
- If Cloudflare's terms change, the static output moves to any static host with no code changes.
- Renzo learns Astro; Claude and Codex both know it well.
