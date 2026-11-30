# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: curious adults** interested in Colombian history, playing on their own for pleasure (Renzo, 2026-11-30). They expect depth, real sources and a game that respects their intelligence.
- **Secondary: students and teachers** (grades 6–11 and up). The game must stay suitable and usable in class.

Primary device: **phone first**; desktop must still be great.

## Product Purpose

A browser game to travel through the history of the territory that is today Colombia, from the first settlers to the present, on a living map. It aims to become a reference in schools. Success: players keep playing without being told to, teachers trust it, and nobody can credibly call it partisan.

## Positioning

- Every statement is traceable to its sources in one click, checked by independent AI reviewers from different vendors and by the editor (MASTERPLAN §4).
- The player does not read history: they **draw the map of it**. The map starts covered and is discovered place by place; each era hides a mystery to solve (GAME_DESIGN §1).
- Teaches how to think (evidence, perspective, cause and consequence), never what to think.

## Operating Context

- Chapters of 10–15 min, one mystery per era (GAME_DESIGN §7). First chapter: "¿Existió El Dorado?" (Eras 2→3).
- Classroom use: teacher assigns a chapter; students play individually.
- Weak connections and low-end devices are common.

## Capabilities and Constraints

- Stack: Astro + React islands + MapLibre GL, static hosting on Cloudflare Pages, local-first progress (ADR 0002).
- Free tools only, licensed for commercial use (MASTERPLAN §7.0): fonts must be OFL or similar; images public domain or own work.
- Content is structured claims with sources; the prototype content in `app/src/data/` is unverified and labelled so.
- Movement on the map by routes and jornadas (GAME_DESIGN §3).

## Brand Commitments

- Name: **Expedición**.
- Voice: **cronista cómplice**: a witty chronicler who winks at the player, with dry humour and curiosity. Never jokes about victims, violence or suffering.
- Language: Colombian Spanish with **regional flavour**: narrators and witnesses use expressions from their region (costeño, paisa, rolo, Pacífico…), with a glossary on tap.
- Visual heritage named in the masterplan as a starting point, not yet a binding style: Comisión Corográfica watercolours, Real Expedición Botánica plates, the field notebook (MASTERPLAN §2).
- Must not look generic or AI-made (Renzo, 2026-11-29): no generic fonts, colours or icons.
- Sacred designs of living peoples (e.g. Arhuaco mochilas) are not used as decoration.

## Evidence on Hand

- Masterplan, game design and editorial rules: `MASTERPLAN.md`, `GAME_DESIGN.md`, `docs/adr/`.
- One verified-pipeline claim (Ley 1874 de 2017) in `content/`; all game content is still unverified prototype text.
- No illustrations, photos, testimonials, partners or users yet. Do not fabricate any.

## Product Principles

1. Trust first: nothing on screen that cannot be sourced.
2. Discovery over delivery: the player earns every place on the map.
3. Many voices, no verdicts on contested history.
4. Short sessions with a reason to come back.
5. Works on a cheap phone on a bad connection.

## Accessibility & Inclusion

WCAG 2.2 AA (MASTERPLAN, AGENTS.md). Keyboard and touch for every interaction; reduced-motion support; readable for 11-year-olds.
