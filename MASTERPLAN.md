# MASTERPLAN — **Expedición**, a Colombian history game

Status: v0.2 draft, 2026-11-29. Owner: Renzo. Changes to this file are logged in `BITACORA.md`.

---

## 1. Vision

A browser game that lets a student travel through the history of the territory that is today Colombia, from the first human settlement to the present, on a living map.

Three goals, ranked:

1. **Trustworthy.** Every statement in the game can be traced to its sources in one click. A teacher can check any claim in under 2 minutes.
2. **Teaches how to think, not what to think.** The game trains historical thinking (evidence, perspective, cause and consequence). It does not hand out verdicts on contested topics.
3. **Fun enough that students open it without being told to.**

Success = teachers in Colombian schools use it as a reference, curious adults play it for pleasure, and nobody can credibly call it partisan.

### Audience

Open to anyone interested in Colombian history. Two entry points to the same content:

- **Modo explorador:** anyone, any age, no account needed. Free exploration.
- **Modo aula:** a teacher creates a class; students join with a code. Grade-band difficulty (grades 6–11 first).

Retos have difficulty levels, so the same ficha works for a 12-year-old and an adult.

### What it is not (difference from Terra)

Terra is a strategy-game skin over present-day data of Catalonia (hex map, resource lenses, one turn = now). Expedición is a **time-travel expedition**: the core axis is time, not resources. Different loop, different aesthetic, different purpose. We take no art, layout, names or mechanics from Terra.

---

## 2. Concept and identity

### The fiction

The player is an *expedicionario/a* of a fictional "Comisión del Tiempo". They carry a **cuaderno de campo** (field notebook) and travel across eras and regions. What they find goes into an **álbum de láminas** (sticker album, a strong Colombian childhood memory).

### Aesthetic direction (to validate in Phase 0 with `impeccable`)

Built on Colombian visual heritage that is in the public domain, not on generic "game UI":

- **Comisión Corográfica (1850s) watercolours** (Codazzi, Manuel María Paz, Carmelo Fernández, Henry Price): landscapes and people of each region. Map style and illustration tone.
- **Real Expedición Botánica (Mutis, 1783–1816) plates**: botanical framing, specimen-card layout for fichas.
- **Field-notebook materials**: paper, ink, pencil annotations, pressed plants, stamps.
- Palette from geography: páramo green, frailejón silver, Magdalena brown, Caribbean turquoise, Andean clay, gold used only as an accent.
- Prehispanic iconography is **drawn from scratch** with credit to the culture and museum. Museum photos are copyrighted; sacred designs (e.g. Arhuaco mochilas) are not used as decoration.

Every asset gets a licence record (`content/assets/*.yml`). No asset ships without one.

### Core loop

1. Choose an **era** on the timeline and a **region** on the map.
2. The map changes to that moment: coastline, settlements, roads, borders, names in use at the time.
3. Explore **hallazgos** (findings) on the map: people, places, objects, events, documents.
4. Solve a **reto** (challenge) to stick the lámina in the album.
5. Unlock the next part of the era. Progress is saved to the account.

### Challenge types (each trains one historical-thinking skill)

| Reto | Skill trained | Example |
|---|---|---|
| **Fuente** | Evidence | Read a fragment of a primary source. Who wrote it, when, why? |
| **Línea** | Chronology, continuity and change | Put 5 events in order; spot what changed and what stayed. |
| **Hilo** | Cause and consequence | Link causes to an outcome; reject false causes. |
| **Voces** | Perspective | Same event told by 3 actors with their own sources. Identify each viewpoint. No "correct side". |
| **Mapa** | Historical geography | Where was this? How did the territory change? |
| **Dato** | Data literacy | Read a census table or chart (DANE, historical censuses). |

Framework: Seixas' *Big Six* historical-thinking concepts, mapped to the Colombian curriculum (see §5).

### Cross-cutting threads ("hilos del tejido")

Each era is read through the same six threads, so students can follow one theme across centuries:

1. Territorio y ambiente
2. Pueblos y poblaciones (indígenas, afrodescendientes, campesinos, migrantes, mujeres)
3. Economía y trabajo
4. Poder, Estado e instituciones
5. Conflicto y convivencia
6. Cultura, ciencia y creencias

---

## 3. Periodization (draft; validated in Phase 1)

The periodization is itself a historiographic choice. It gets its own ADR and an independent review. Dates below are placeholders until verified.

| # | Era | Approx. range |
|---|---|---|
| 0 | Primeros pobladores | late Pleistocene to ~ 7000 BP |
| 1 | Primeras aldeas y cerámica | ~ 7000 BP to ~ 1000 BCE |
| 2 | Sociedades complejas prehispánicas (Muisca, Tairona, Zenú, San Agustín, Tierradentro, Calima, Quimbaya, Nariño, Tumaco–La Tolita, Amazonía, Orinoquía) | ~ 1000 BCE to 1500 CE |
| 3 | Conquista | 1499 to ~ 1550 |
| 4 | Nuevo Reino de Granada y Virreinato (colonia, esclavización, resistencias, palenques) | ~ 1550 to 1810 |
| 5 | Independencias y Gran Colombia | 1810 to 1831 |
| 6 | Siglo XIX republicano (federalismo, guerras civiles, 1886, Mil Días, Panamá) | 1831 to 1903 |
| 7 | Hegemonías, modernización y República Liberal | 1903 to 1946 |
| 8 | La Violencia y Frente Nacional | 1946 to 1974 |
| 9 | Conflicto armado, narcotráfico y Constitución de 1991 | 1974 to 1991 |
| 10 | Colombia desde 1991 | 1991 to present |

**Coverage rule:** each era must have content for all six natural regions (Caribe, Pacífica, Andina, Orinoquía, Amazonía, Insular) and for the six threads (§2), or say explicitly why sources are thin. Afro-Colombian, indigenous, Raizal and women's history run through every era from their first appearance, not only in one era. A coverage matrix (`docs/cobertura.md`) is checked per era.

**Recent-history rule (proposal, ADR needed):** events less than 10 years old are shown as **data and documented facts only**, with no narrative interpretation and no evaluation of governments in office or recently in office.

---

## 4. Editorial integrity system (the heart of the project)

### 4.1 Content as code

All content lives in git as small structured files, validated by a schema. Nothing is written inside UI code.

```
content/
  claims/      one atomic, checkable statement per file
  entities/    people, places, groups, objects
  events/      events, each built from claims
  sources/     bibliographic record + archived URL + licence
  perspectives/ "Voces" sets for contested events
  eras/        era definitions, map layers, curriculum links
  assets/      images, maps, audio + licence records
```

A **claim** (the unit of truth) has:

- `text_es` (and later `text_en`)
- `date` with precision (`year`, `decade`, `circa`, `range`) and uncertainty
- `place` (geo reference)
- `sources[]`: each with exact locator (page, folio, table) and a quoted passage
- `type`: `fact` / `interpretation` / `debate`
- `contested`: true/false; if true, it must link to a `perspectives` set
- `status`: `draft` → `sourced` → `verified` → `neutrality_checked` → `human_reviewed` → `published`
- `review_log[]`: who checked what, with which model, when, and the outcome

Changes go through pull requests. Git history is the audit trail.

### 4.2 Source policy

| Tier | Examples | Use |
|---|---|---|
| **T1 primary / official** | Archivo General de la Nación, Archivo General de Indias (PARES), Biblioteca Nacional de Colombia, DANE, IGAC, legal texts, original chronicles | Cite directly. Always say whose voice it is. |
| **T1 academic** | ICANH, peer-reviewed journals (*Historia Crítica*, *Anuario Colombiano de Historia Social y de la Cultura*, *Revista Colombiana de Antropología*), university press books | Cite directly. |
| **T2 institutional reference** | Banco de la República (Red Cultural, Museo del Oro), Centro Nacional de Memoria Histórica, Comisión de la Verdad, JEP, museums | Cite, and name the institution's mandate. For conflict topics, never as the only source. |
| **T3 press and outreach** | National and regional press with a named author and date; outreach magazines written by historians (e.g. *Credencial Historia*) | Context and dates only; never the only source for a contested claim. Unsigned or opinion pieces are not cited as fact. |
| **T4 discovery only** | Wikipedia, Wikidata, blogs, AI output | Never cited. Used to find T1–T2 sources. |

Rules:

- Every source URL is archived (Wayback Machine) when added; the game links both.
- Every claim needs at least 1 T1/T2 source; every **contested** claim needs at least 2 independent ones from different institutional positions.
- Numbers (victims, population, production) are shown as **ranges with their sources**, never as a single number when sources disagree.

### 4.3 Neutrality policy

Neutrality here means **fair method**, not "both sides are always equal".

1. **Separate the layers.** Every text is tagged fact / interpretation / debate, and the UI shows it.
2. **Symmetry test.** Equivalent acts by different actors (state forces, guerrillas, paramilitaries, colonial and republican authorities, etc.) are described with the same verbs, the same level of detail and the same sourcing standard. A script compares the verbs used per actor across claims (Ollama pre-screen) and flags differences for review.
3. **Language guide.** A glossary of loaded terms with the neutral choice and why (e.g. how to name the conquest, the armed groups, the victims). Lives in `docs/editorial/glosario.md`.
4. **Perspective sets.** Contested events get a "Voces" set: each actor's view, in their own documented words, labelled as their view.
5. **Bias panel.** An independent reviewer reads each contested text as a set of readers would. Base set: a progressive teacher, a conservative parent, an indigenous leader, a member of a military family, an Afro-Colombian community leader, a campesino from a conflict zone. Each era can add personas relevant to it (e.g. a Raizal islander, a victim of a specific armed group, a business owner). Anything any of them could fairly call one-sided is flagged.
6. **No verdicts on living politics.** See the recent-history rule (§3).
7. **Public corrections.** Every ficha has "Reportar un error". Reports become GitHub issues; fixes are logged in the bitácora and in a public changelog.

### 4.4 What students see

Every ficha has a **"¿Cómo lo sabemos?"** panel: sources with quotes and links, type (fact / interpretation / debate), and its verification status, shown honestly (e.g. "verificado por dos sistemas de IA independientes y revisado por el editor").

### 4.5 Human review

- **Renzo is the human editor.** He approves every claim to `human_reviewed` and every ADR.
- **Independent agents** do the rest of the checking (§6).
- **Colombian teachers:** informal feedback when reachable; not a blocker.
- **The public:** "Reportar un error" on every ficha is a review channel too.

Because there is no professional historian on the team, the system relies harder on rules a machine can check: an exact quoted passage per source, at least two sources for anything contested, and periodic re-audits of already published claims (§6.5).

---

## 5. Curriculum alignment (to verify in Phase 1)

Map each era and reto to:

- Ley 1874 de 2017 (history of Colombia as a mandatory subject) and the MEN curriculum guidelines issued under it.
- MEN *Estándares Básicos de Competencias en Ciencias Sociales*.
- MEN *Derechos Básicos de Aprendizaje (DBA)* for Ciencias Sociales, per grade.

School target v1: **grades 6–11** (ages ~11–17), inside the open-to-all game (§1). Text reading level is checked per grade band. Primary school (grades 3–5) is a later, simplified mode.

Output: `docs/curriculo/matriz.md`, a table linking DBA/standards to eras and retos, so a teacher can find "what covers grade 8, DBA X".

---

## 6. Multi-agent orchestration

### 6.1 Principles

1. **The checker is never the author's vendor.** Claude writes, OpenAI checks; OpenAI writes, Claude checks. Different model families make different mistakes.
2. **Blind review.** The checker gets the claim and the cited sources, not the author's reasoning, so it cannot be anchored by it.
3. **Fixed rubrics** in `ops/prompts/`, versioned in git. Reviews are reproducible.
4. **Disagreement escalates, never auto-resolves.** Two failed loops on a claim → human queue.
5. **Git is the message bus.** Agents communicate through files, branches and PRs, not chat. Everything is reviewable.
6. **Every run writes a bitácora entry** (tool, model, task, outcome).

### 6.2 Roles

| Role | Tool and model | Does | Never does |
|---|---|---|---|
| **Orquestador** | Claude Code, Opus | Plans, splits work into tasks, merges PRs, keeps MASTERPLAN and ADRs | Verify its own content |
| **Investigador** | Claude Code, Sonnet + web search | Finds sources, drafts claims with quotes and locators | Publish |
| **Verificador** | Codex CLI, OpenAI frontier model, read-only, web search on | Re-retrieves each source, checks the quote exists and supports the claim | See the author's reasoning |
| **Revisor de neutralidad** | Codex CLI (bias panel); Ollama pre-screen for loaded words | Symmetry test, loaded language, missing perspectives | Rewrite content itself |
| **Pedagogo** | Claude Code, Sonnet | Reading level, curriculum mapping, reto design | Change facts |
| **Constructor** | Claude Code (main features); Codex (parallel, well-scoped tickets) | Builds the app | Merge its own PR without cross-vendor review |
| **Auditor estructural** | `auditor-deep` agent + Codex, at each milestone | Architecture, security, plan-level mistakes | Edit code |
| **Obrero local** | Ollama `qwen3:14b`, `nomic-embed-text` | Bulk, cheap, private jobs (see below) | Final decisions on content |
| **Editor humano** | Renzo | Final sign-off (`human_reviewed`), ADR approval | — |

### 6.3 Local models (Ollama) — free, unlimited, offline

Hardware: M4 Pro, 24 GB. `qwen3:14b` and `nomic-embed-text` run fine. `gpt-oss-20b` (OpenAI open weights, Apache 2.0, 12 GB) runs on llama.cpp (`ops/bin/start-gpt-oss.sh`), not Ollama, and is the stronger local reviewer. Use medium effort and cap output.

Local models are not from Anthropic, so they are valid **independent reviewers of Claude's work** when ChatGPT quota is out. They are weaker and have no web search, so their verdicts are marked `provisional` and re-checked by Codex in the next quota window.

- **Embeddings + dedupe:** find near-duplicate claims and contradictions across eras.
- **Retrieval index** over downloaded public-domain sources, so research agents spend fewer tokens.
- **Loaded-word pre-screen** against the glossary before Codex sees it (cuts paid review volume).
- **Readability scoring** per grade band.
- **Schema and style linting**, first-draft English translations.
- Runs as nightly batch jobs; results go to `ops/reports/`.

### 6.4 Usage budget (route work to the cheapest tool that can do it)

| Work | Tool | Why |
|---|---|---|
| Architecture, orchestration, hard design calls | Claude Opus | Highest reasoning, used sparingly |
| Research drafting, app building, pedagogy | Claude Sonnet | Bulk of Claude usage |
| Verification, neutrality panel, milestone audits | Codex (OpenAI) | Independence; spends ChatGPT plan, not Claude |
| Parallel scoped tickets (components, scripts) | Codex | Uses ChatGPT capacity in parallel with Claude |
| Lint, embeddings, readability, pre-screen, translation drafts | Ollama | Free, private, runs overnight |

### 6.5 Usage rules (tokens are the scarcest resource)

Incidents: 5 parallel Codex reviews hit the ChatGPT limit on 2026-10-27; one `gpt-6.2-astra` high-effort plan review used the whole remaining window on 2026-11-29.

1. **Deterministic first, LLM last.** Code checks what code can check: quote is a substring of the fetched source text, URL resolves, archive exists, schema valid, date format, duplicates (embeddings). An LLM only judges what needs judgement: "does this passage support this claim?", "is this framing one-sided?".
2. **Small inputs.** Reviewers get one claim + its source excerpts, never the whole repo. Batch 10–20 claims per call.
3. **Default model tiers (Codex):**

| Tier | Model and effort | Use |
|---|---|---|
| Bulk | `gpt-6-luna`, low | Format and support checks on simple claims |
| Default | `gpt-6.2-sol`, medium | Claim verification, neutrality panel, PR code review |
| Heavy | `gpt-6.2-astra`, medium | Milestone audits only, with Renzo's OK, 1 run at a time, never in parallel |

4. **Default model tiers (Claude):** Sonnet for research and building; Opus only for orchestration, architecture and security review; Haiku for lookups.
5. **Fallback chain for independent review:** Codex → local non-Anthropic model (`gpt-oss-20b` or `qwen3:14b`, verdict `provisional`) → queue for the next window. Never fall back to Claude for reviewing Claude's work.
6. **Log tokens.** Every agent run records model, effort and tokens used in its bitácora entry. Weekly review of where usage went.
7. **Max 1 Codex run in parallel** unless it is the Bulk tier.

### 6.6 Pipeline for one claim

```
Investigador (Claude)        -> status: sourced
  |  PR opened
Ollama pre-screen            -> lint, dedupe, loaded words, readability
  |
Verificador (Codex, blind)   -> pass: verified | fail: back to Investigador with reason
  |
Neutralidad (Codex panel)    -> pass: neutrality_checked | flag: back, or human queue
  |
Editor humano (Renzo)        -> human_reviewed
  |
Release                      -> published
```

Re-audit: each month, a random 10% of published claims are re-verified by a different model than the one that first verified them.

### 6.7 Orchestration tooling (built in Phase 0)

- `AGENTS.md`: shared rules every tool reads (Claude Code via `CLAUDE.md` symlink, Codex reads `AGENTS.md` natively).
- `ops/prompts/`: one versioned prompt + rubric per role.
- `ops/tasks/`: task files with frontmatter (`owner`, `tool`, `status`, `era`, `branch`).
- `ops/bin/`: scripts such as `verify-claims`, `neutrality-panel`, `local-lint`, `audit`, each wrapping `codex exec` / `ollama run` and writing reports + a bitácora entry.
- GitHub Actions: schema validation, broken-link and archive check, build, test, on every PR.

---

## 7. Technical stack (proposal, ADR-0002)

Criteria: runs on low-end school devices and weak connections, simple to review, and the free-tools rule below.

### 7.0 Free-tools rule

Every tool, service, library, font, dataset and model must be:

1. **Free** to use, with no paid tier needed to run the game.
2. **Licensed for commercial use**, so the game can be sold later without replacing anything.
3. **Replaceable**: open source or with an export path, so no free tier can trap the project.

Each dependency gets a row in `docs/licencias.md` (name, licence, commercial use yes/no, limits, exit plan) before it is added. The AI subscriptions Renzo already pays for (Claude, ChatGPT) are build tools, not part of the shipped game.

Consequences for the v0.1 proposal:

- **Vercel Hobby is out**: its free plan is for non-commercial use only. Hosting moves to **Cloudflare Pages** (free plan, commercial use allowed, static bandwidth not metered). Verify the current terms in Phase 0.
- **Mapbox and Google Maps are out** (paid, restrictive terms).
- **Wikipedia text is never copied** (CC BY-SA would force share-alike on our content).

### 7.1 Stack

| Layer | Choice | Licence / cost | Why |
|---|---|---|---|
| Site and game | **Astro + TypeScript strict**, React islands for the map and retos | MIT | Content-heavy site with little JS: fast on low-end devices; one static page per ficha (shareable, citable, indexable) |
| Hosting | **Cloudflare Pages** | Free plan | Static output; commercial use allowed |
| Map | **MapLibre GL JS** + our own stylized vector layers (PMTiles) | BSD-3 | No API key; full control of the Corográfica look |
| Geodata | Natural Earth (public domain), IGAC open data, OpenStreetMap only if needed (ODbL, attribution) | Free | Historical layers built from researched sources |
| Content | YAML in git → validated (zod) → compiled to static JSON per era | — | Reviewable, cacheable, offline-ready, no DB cost |
| Progress | **Local-first**: browser storage (IndexedDB) works with no account | — | Explorers never need an account; nothing breaks if the backend is down |
| Accounts and sync | **Supabase** free plan (Auth + Postgres + RLS) | Apache 2.0, self-hostable | Only for classes and cross-device sync. Free-plan limits (DB size, monthly users, pause after a week idle) are acceptable because progress is local-first; exit plan is self-hosting |
| Offline | PWA service worker, era packs cached | — | Rural schools with poor connectivity |
| Fonts | OFL fonts, self-hosted | OFL | Commercial use allowed |
| CI | GitHub Actions | Free (unlimited on public repos, monthly minute quota on private) | Schema, links, build, tests |
| Tests | Vitest, Playwright, axe | MIT / Apache / MPL | Accessibility is a requirement for schools |
| Local AI | Ollama (`qwen3:14b`, `nomic-embed-text`), llama.cpp (`gpt-oss-20b`) | MIT / Apache 2.0 | Free, unlimited, private |

### 7.2 Repo visibility and licensing

- Public now, private later. Until a licence is chosen, content and code stay **all rights reserved** (no open licence file), so selling later stays possible.
- Anything public can be copied while it is public. Do not commit unpublished research notes or anything sensitive.

### Accounts and minors (privacy by design)

Most users are minors. Colombian data-protection law (Ley 1581 de 2012) restricts processing minors' data. Design:

- **Explorers (anyone)** play with no account; progress stays in the browser. Adults can create an account (email) to sync devices.
- **Teachers** sign up with email. They create classes.
- **Students** join with a class code and a **pseudonym**. No email, no real name, no birth date. Their local progress links to the class.
- Data stored: progress, retos solved, album. Nothing else. No ads, no trackers.
- Local progress can be exported and imported as a file, so a lost or wiped device does not lose it.
- RLS on every table; a student sees only their own data; a teacher sees only their classes.
- Legal review of the privacy policy before the classroom pilot (manual step).

---

## 8. Bitácora and decision records

- **`BITACORA.md`**: append-only log, newest first. One entry per work session or agent run: date, tool + model, what, why, how, result, verification status, links.
- **`docs/adr/`**: one file per significant decision (Architecture/Editorial Decision Record): context, options, decision, consequences, reviewer. Periodization, neutrality rules and stack all get ADRs.
- **`ops/reports/`**: raw verification, neutrality and audit reports, referenced from the bitácora.
- Monthly: a public, readable changelog generated from the bitácora (good portfolio material).

---

## 9. Roadmap

Time estimates assume ~10 hours/week of your time with agents doing the bulk. Adjust when real pace is known.

| Phase | Goal | Done when | Estimate |
|---|---|---|---|
| **0. Cimientos** | Repo, AGENTS.md, editorial policies, schemas, ops scripts, CI, ADRs 0001–0004, design direction | A dummy claim passes the full pipeline end to end, automatically | 2 weeks |
| **1. Investigación base** | Periodization validated, source registry, curriculum matrix, glossary; **pilot era researched** (Era 2, Muisca focus: rich sources, lower political heat) | ~60 claims `verified`; periodization ADR reviewed by Codex + Renzo | 3 weeks |
| **2. Vertical slice** | Map + timeline + Era 2 playable, 3 reto types, album, "¿Cómo lo sabemos?" panel, local progress | Someone can play 20 minutes with no account; UX audit and WCAG 2.2 AA check (axe + manual keyboard pass) pass | 3 weeks |
| **3. Cuentas** | Supabase auth, classes, pseudonymous students, progress sync, teacher view | Security audit (Opus) passes; RLS tested | 1–2 weeks |
| **4. Stress test** | Research one hot era early (Era 8: Bogotazo and La Violencia) to stress the neutrality system | Bias panel passes in two vendors; Renzo sign-off | 3 weeks |
| **5. Producción** | Remaining eras, one at a time, same loop | Each era: verified, neutral, reviewed, playable | ~3–4 weeks per era |
| **6. Piloto abierto** | Share with reachable teachers and a small public group; low-end devices, offline | Feedback logged, fixes shipped | 1–2 months |
| **7. Lanzamiento** | Public release, corrections workflow, teacher guide | Live, with public changelog | — |

**MVP gate:** Phases 0–3 are the MVP (one playable era with accounts). Phases 4+ start only after the MVP is live and the real pace is known; the roadmap is re-estimated then.

Each phase ends with an **independent milestone audit** (cross-vendor) and a bitácora entry.

---

## 10. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| AI-hallucinated facts or citations | Fatal for trust | Quote + locator required; blind cross-vendor verification; archived URLs |
| Perceived political bias | Fatal for school adoption | Neutrality policy, bias panel, recent-history rule, human sign-off, public corrections |
| Both AI vendors share the same blind spot | Subtle errors pass | Three model families (Anthropic, OpenAI, Qwen); quote-level source rules; monthly 10% re-audit; Renzo spot-checks |
| No professional historian on the team | Errors of interpretation; weaker credibility with schools | Stricter machine-checkable rules (§4.5); public error reports; invite expert review once a playable era exists |
| Usage limits (Claude / ChatGPT) | Stalls | Usage rules §6.5; local fallback reviewers; deterministic checks first |
| A free plan changes its terms | Hosting or auth breaks | Free-tools rule §7.0: every dependency has an exit plan |
| Scope explosion (10,000+ years) | Never ships | Vertical slice first; one era at a time; claim budget per era |
| Minors' data | Legal and ethical risk | Pseudonymous accounts, minimal data, RLS, legal review |
| Copyright of images | Takedown | Public-domain and own art only; licence record per asset |
| Cultural misrepresentation of indigenous and Afro-Colombian peoples | Harm and loss of trust | Consultation, no sacred designs as decoration, peoples described in present tense where they exist today |


---

## 11. Decisions

Decided (2026-11-29):

- **Audience:** open to everyone; schools are one entry point (§1).
- **Human review:** Renzo + independent agents; teachers informal (§4.5).
- **Tools:** free, commercial-use-allowed only (§7.0).
- **Repo:** public for now, private later; all rights reserved (§7.2).

- **Name:** Expedición (alternatives considered: Aquí Pasó, Huellas, Corográfica).
- **Local reviewer:** `gpt-oss-20b` added, served by llama.cpp.

Open:

1. **Language.** Proposal: Spanish first, English later.
2. **Pilot era.** Proposal: Era 2 (Muisca) as pilot, Era 8 as stress test.
