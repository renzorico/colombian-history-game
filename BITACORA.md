# Bitácora

Append-only log of progress, changes, and the why and how behind them. Newest entry first.
Decisions with lasting impact also get an ADR in `docs/adr/`.

## Entry format

```
## YYYY-MM-DD — <short title>
- **Who:** <human | tool + model> (role)
- **What:** what was done or decided
- **Why:** the reason
- **How:** method, prompts, sources, commands
- **Result:** outcome, files changed, links to reports
- **Verification:** not verified | verified by <tool + model> | human-reviewed by <name>
- **Next:** the next action
```

---

## 2026-11-30 — Atlas slice 1: 3D relief, fog of colour, first investigation

- **Who:** Renzo (go-ahead) + Claude Code, Opus 5.5
- **What:** New home at `/` (`app/src/atlas/`): globe opening that flies down onto real 3D Andes (MapLibre 6 globe projection + terrain from AWS Terrain Tiles, hillshade, sky); fog of war as **desaturation** (unexplored land in greyscale, investigated places bloom into colour; `bruma.ts`, canvas with `mix-blend-mode: color`); gold signals; flying into a site opens a dossier (what was found, how it is dated, what is debated, evidence, where to research); case panel with evidence; conclusion by choosing supported statements; solving lifts the fog, draws the arrival route from the isthmus and unlocks Season 2 on the 7-season timeline; lenses (3D relief, rivers, today's borders as a reference). Investigation: "¿Quiénes llegaron primero a esta tierra, y cómo llegaron?" with El Abra, Tibitó, Tequendama and Serranía de La Lindosa. Comic slice archived at `/archivo/despertar`.
- **How:** New fonts Alegreya and Alegreya Sans (OFL; by an Argentine type foundry). Elevation tiles need attribution (Mapzen, AWS Open Data, SRTM), shown on screen.
- **Result:** Played on desktop (800 px pane) and 375 px phone. Fixed during play-test: map canvas stuck at 400x300 (resize on load + ResizeObserver), a dark veil that hid the relief (replaced by desaturation), the site hidden behind the dossier (camera padding), a crash when the map remounted before its style loaded (ready flag reset + `isStyleLoaded` guard), stale hint text, case card over the dossier on phones.
- **Known gaps:** content unverified (dates and debates must go through the claim pipeline); no actor-decision moments yet (planned from Season 2); Season 2 is unlocked but empty; tiles load slowly on first visit; no tests for the atlas logic.
- **Verification:** Not verified (prototype content).
- **Next:** Renzo plays it and gives feedback.

## 2026-11-30 — Rewire: adults, the map as protagonist

- **Who:** Renzo (decisions) + Claude Code, Opus 5.5
- **What:** Renzo stopped the knapping-puzzle build: "too childish, movement weird and counterintuitive; this is for adults; I didn't mean to play as a character." New direction in `GAME_DESIGN.md` §00: the map is the protagonist (no avatar); 3D cinematic relief combined with a living data atlas (lenses + timeline); investigations per era; decision moments as real historical actors, then compared with history; keep the 7 seasons and fog-of-war discovery.
- **Why it went wrong:** I read "a character you can dress" as "play as an avatar" and optimised for children, compounding over three builds. Lesson: confirm the player's role and audience before building mechanics around them.
- **How:** Three adult directions shown (cinematic relief, data atlas, night documentary) and four questions. Free elevation tiles (AWS Terrain Tiles, terrarium) checked as reachable for the 3D relief.
- **Result:** Direction recorded; nothing built yet. The comic slice (`app/src/despertar/`) and the knapping puzzle remain uncommitted as reference.
- **Next:** Agree the first slice of the atlas with Renzo before building.

## 2026-11-30 — Point-and-walk exploration added to "El despertar"

- **Who:** Renzo (feedback and decisions) + Claude Code, Opus 5.5
- **What:** Renzo: "better, but clicking and clicking gets boring; characters should move and explore; build on top, don't restart; main users are curious adults." Decisions: point and walk; depth through objects to examine, conversations and puzzles; mixed chapter length (15–20 min main path + optional depth); ambient sound and music per season. PRODUCT.md now names curious adults as the primary audience.
- **How:** Built on the existing engine. New step type `explorar` (`historia.ts`), `Explorador.tsx` (tap the floor to walk at constant speed, walk bob, perspective scale by depth, camera follows with eased parallax, wider camera on portrait phones, tappable arrows at the screen edge for off-screen points), `ObjetoVista.tsx` (zoomed object with numbered details and its source), branching gesture dialogues that grant clues, and an exit that opens once the required points are visited. First explorable scene: the camp (elder, stone scraper, stretched hide), between receiving the cloak and the night by the fire.
- **Result:** Played on a 375 px phone viewport: walking, scraper details, the elder's gesture conversation, the clue grant and the exit unlock all work. Fixed during play-test: a narrow portrait camera, overlapping edge arrows, stopping too close to people.
- **Known gaps:** no leg walk cycle (body bob only); NPCs are static; only the camp is explorable; no puzzle yet; no audio beyond short effects; content unverified.
- **Verification:** Not verified (prototype content).
- **Next:** Renzo chooses the next increment (see the end of this session).

## 2026-11-30 — Vertical slice v2 "El despertar" (comic ink), first playable build

- **Who:** Renzo (go-ahead) + Claude Code, Opus 5.5
- **What:** New game at `/` (`app/src/despertar/`): comic-ink title screen; story engine playing beats from data (`historia.ts`); camera that frames a focus point on any screen shape, with parallax layers; captions, speech/thought/symbol bubbles, sound-effect words, flash; choices that branch and rejoin (museum, three ways across the plain, three ways to greet the group); character creator (name, él/ella, 6 skin tones, 6 hairstyles, 5 hair colours) whose character appears in every scene; outfit change by era (hoodie to hide cloak); rewards (clue, garment, legendary lámina, mystery); map moment where today's Colombia appears as a ghost over a land with no names; "Continuará" card. Progress saved locally. Older versions moved to `/capitulos`.
- **Why:** Renzo's direction of 2026-11-30 (GAME_DESIGN §0).
- **How:** Self-hosted OFL fonts (Bangers, Comic Neue; new dependencies `@fontsource/bangers`, `@fontsource/comic-neue`). All art is authored SVG in code. Spanish agreement through `g(jugador, el, ella)`.
- **Result:** Played end to end on a 375 px phone viewport. Fixed during play-test: camera offsets that missed speakers on portrait screens (now `foco(x, y, zoom, depth)`), creator layout overlap, caption under the HUD, mixed-person thought text, reward card over faces, map spilling out of its frame. Typecheck and build pass.
- **Known gaps:** story and art unverified (El Abra, Tibitó, Tequendama to research); deep-time coastline not shown; child drawn with adult proportions; no desktop-width pass yet; no tests for the engine; the El Dorado chapter is still in the old style.
- **Verification:** Not verified (prototype content).
- **Next:** Renzo plays it and gives feedback; then a strategy (non-combat) decision scene, and the El Dorado chapter rebuilt in comic ink.

## 2026-11-30 — Direction change: from "lámina" to a comic-ink videogame

- **Who:** Renzo (decisions) + Claude Code, Opus 5.5
- **What:** Renzo rejected the Lámina Corográfica look ("too editorial and old-fashioned, like a book") and asked for a videogame: a character you design whose clothes change by era, an unknown-place opening, real scenes with smooth motion, choices and paths, a map that changes as "Colombia" appears and changes, and a style that mutates by era.
- **How:** Showed four styles drawing the same wake-up scene (painted layers, cut paper, isometric 3D, comic ink), then asked four questions.
- **Decisions:** comic ink; strategy instead of combat; your path changes but history doesn't; a present-day time traveller you design. Recorded in `GAME_DESIGN.md` §0, with a seven-season proposal.
- **Result:** The lámina work (rebuilt map paint layer, watercolour landing, Impeccable reviews) stays uncommitted on `prototype/v0` as reference; its finish review ended in "rebuild" and is superseded. Lessons kept: travel along routes, fog reveal, the gold law for rewards, champán token idea.
- **Verification:** Not applicable (design decision).
- **Next:** Validate the seasons, then build a vertical slice: character creator, wake-up opening, first comic scenes with choices.

## 2026-11-29 — Game design pivot and vertical slice v1, pass 1: "¿Existió El Dorado?"

- **Who:** Renzo (feedback and decisions) + Claude Code, Opus 5.5
- **What:**
  - Renzo's feedback on prototype v0: "a flat map with dots and a/b/c cards is not a game"; needs motion, intrigue, a storyline, a sense of accomplishment, a promise, and a map that mutates with time and is discovered little by little. Also: markers lagged when the map moved.
  - New `GAME_DESIGN.md`: promise ("Colombia está por descubrir…"), player fantasy (cartógrafo/a del tiempo), core loop (mystery, travel, reveal, clue, reto, reward, deducción, map transformation), living-map layers, 7 reto types, honest reward system, 11 chapter mysteries.
  - Renzo's choices: first chapter **El Dorado** (Eras 2→3); movement by **routes + jornadas**.
  - Built pass 1 of 3: landing page with the promise; `/capitulo/el-dorado` with intro, fog of war (paper canvas with ink-edged reveals, rivers ghosting through), expedition token animated along routes, travel trail, jornadas, 9 places with scenes, clue cards, lámina rarity (común / rara / legendaria with shine), year stamps, synthesized sounds with mute, clue notebook, deducción board with a red herring, final screen with medal (oro/plata/bronce by jornadas). Old prototype kept at `/explorar`.
- **Why:** Prove the feel (movement, discovery, reward) before scaling content.
- **How:** Pure reducer for game rules (`app/src/game/state.ts`); fog as a canvas inside MapLibre's container, above the map and below markers (`app/src/game/fog.ts`); Web Audio for sounds (no audio files). Bugs fixed: marker lag (CSS transition on the element MapLibre positions with `transform`); dot offset (marker anchored on dot+label); routes hidden under fog (now inked on the fog); deducción badges gave away the answer (red herring added); Astro dev toolbar covering controls (disabled).
- **Result:** Full loop tested in the browser: intro, travel with animation, reveal, scene, clues, saved progress restored, deducción, gold medal. Typecheck and build pass.
- **Known gaps:** routes approximate rivers by hand (use real river geometry later); no new reto types yet (pass 2); no era transformation (pass 3); no tests for `state.ts` yet; JS bundle 1.4 MB (MapLibre); content unverified.
- **Verification:** Not verified (prototype content).
- **Next:** Renzo plays `/capitulo/el-dorado` and gives feedback; then pass 2 (Fuente, Voces, Hilo, Mapa retos).

## 2026-11-29 — Prototype v0: playable map, timeline, fichas, retos, album

- **Who:** Renzo (decision: prototype before finishing Phase 0, to test and give feedback early) + Claude Code, Opus 5.5
- **What:** `app/` with Astro 7 + React 19 + MapLibre GL 6 (ADR 0002 stack). Map drawn from our own Natural Earth layers (`ops/bin/build-geo.py`, public domain, no tile server or API key). 11 eras on a timeline; 21 hallazgos across 10 eras; each ficha shows type (hecho / interpretación / debate) and a "¿Cómo lo sabemos?" panel; multiple-choice reto per hallazgo to collect its lámina; album by era; "Línea del tiempo" reto after 4 láminas; local-first progress with export/import (ADR 0002).
- **Why:** Test whether the core loop is fun and the look works before weeks of research.
- **How:** Content in `app/src/data/hallazgos.ts` written from general knowledge, **not verified**, labelled "Prototipo · contenido sin verificar" in the UI; each ficha names where to research ("fuente por investigar"), never a fake citation. Fixes along the way: MapLibre worker broke under Vite pre-bundling (`optimizeDeps.exclude`); grid `min-width` overflow on phones.
- **Result:** Runs locally; typecheck clean; build OK; tested in the browser on desktop and 375 px phone width: open ficha, solve reto, lámina collected, progress saved.
- **Known gaps:** no Orinoquía or Insular hallazgo yet; Era 1 has only one; no "Voces" reto; art is CSS only; facts unverified.
- **Verification:** Not verified (prototype content must be replaced by pipeline claims before any public release).
- **Next:** Renzo plays it and gives feedback; then resume Phase 0 (Pass B tests, C, D).

## 2026-11-29 — Phase 0, Pass B (checkpoint): source checker and blind verify step

- **Who:** Claude Code, Opus 5.5 (Orquestador) + `gpt-oss-20b` (verificador, provisional)
- **What:** `ops/lib/` (shared `llm.py` backends with reviewer tiers and quota detection, `sources.py`, `content.py`); `ops/bin/check-sources.py` (fetch, verbatim quote match, Wayback archive); `ops/bin/verify-claims.py` (vendor check, deterministic gate, blind rubric `ops/prompts/verify-claim.md`, report, review_log, status); `local-review.py` now uses the shared backends (`--reviewer gpt-oss|qwen3`). New dependency: `ruamel.yaml` (MIT) to edit YAML without losing comments.
- **Why:** Phase 0 exit criterion: a claim passes the pipeline automatically.
- **How:** `check-sources.py --archive`: quote found; reused an existing Wayback snapshot (2026-10-19). `verify-claims.py --reviewer auto`: Codex quota out, fell back to gpt-oss: `pass`, provisional, 1,185 tokens in, 424 out. Claim stays `sourced` (correct per ADR 0003).
- **Result:** Pipeline works end to end up to the provisional verdict. Missing: a non-provisional Codex pass, and tests for the new scripts.
- **Incident:** Running gpt-oss-20b (12 GB) made the laptop unusable for anything else, and two Claude sessions ended mid-run. **Rule from now on:** local LLM jobs run only when Renzo is not using the laptop (or at night), with the smallest context that fits; prefer Codex bulk tier for short checks.
- **Verification:** Not verified (tooling).
- **Next:** Paused by Renzo's decision to build a playable prototype first, so he can test and give feedback. Resume Pass B (tests, Codex run), then C and D.

## 2026-11-29 — Phase 0, Pass A: ADRs, schemas, validator, first claim, CI

- **Who:** Renzo (go-ahead) + Claude Code, Opus 5.5 (Orquestador)
- **What:**
  - Merged PR #1. Phase 0 split into 4 passes: A (schemas, validator, CI), B (source checker + verify step end to end), C (editorial docs + `docs/licencias.md`), D (design direction).
  - ADRs 0001 (content as code), 0002 (stack), 0003 (independent review enforced by the validator), all `proposed`.
  - `schemas/claim.schema.json`, `schemas/source.schema.json`; `ops/tooling/vendors.yml` (tool → vendor map).
  - `ops/bin/validate.py`: schema, id/file/era consistency, source existence, T3-only rule, contested → 2 publishers, and the status gates of ADR 0003 (different-vendor verifier, provisional passes never count, editor must be human, report files must exist).
  - `tests/test_validate.py`: 13 tests, one per rule, proving each rule rejects the case it exists for.
  - CI: `.github/workflows/content.yml` runs tests and validator on every PR.
  - First real claim: `c-10-ley-1874-historia-obligatoria` with source `s-ley-1874-2017` (Art. 1 quoted verbatim). Status `sourced`.
- **Why:** MASTERPLAN §9: Phase 0 is done when a claim passes the full pipeline automatically. Rules in prose can be ignored by an agent; rules in CI cannot.
- **How:** Python + `uv` (new dependencies: `pyyaml`, `jsonschema`; dev: `pytest`, all MIT). Law text fetched from `secretariasenado.gov.co` and read directly. Claude authored the claim, so Claude cannot verify it: next step is Codex.
- **Result:** `validate.py`: 1 claim, 1 source, 0 errors. Tests: 13 passed.
- **Fact check of the plan:** Ley 1874 de 2017 confirmed from the primary text: dated 27 Dec 2017, Diario Oficial 50.459, Art. 1 "restablecer la enseñanza obligatoria de la Historia de Colombia". The MASTERPLAN §5 reference is correct. Pending independent verification.
- **Verification:** Not verified (author: Claude).
- **Next:** Pass B: source checker (fetch, Wayback archive, quote match) and the verify step (Codex `gpt-6.2-sol` medium, fallback gpt-oss) moving this claim to `verified`.

## 2026-11-29 — gpt-oss-20b via llama.cpp; second independent plan review

- **Who:** Claude Code, Opus 5.5 (Orquestador) + `gpt-oss-20b` (OpenAI open weights) on llama.cpp (independent reviewer, provisional)
- **What:** Installed llama.cpp 1.1.0 (`brew install llama.cpp`, MIT). Added `ops/bin/start-gpt-oss.sh` (serves gpt-oss on `127.0.0.1:8081`) and a `--backend llama-server` option to `ops/bin/local-review.py`, which also now fails loudly on empty or truncated answers. Ran the plan review.
- **Why:** Ollama cannot run the Hugging Face gpt-oss GGUF (see entry below). llama.cpp is what the file was built for.
- **How:** First run at `--effort high` looped: 23k tokens of reasoning, no answer, killed. Rerun at `--effort medium` with a 12k output cap: 7,996 tokens in, 9,780 out, 322 s, ~25 tokens/s. Report: `ops/reports/2026-11-29-plan-review-gpt-oss-20b.md`.
- **Result:** 18 findings. Triage (by Claude, the author; Renzo to confirm):
  - Accepted: automated verb comparison for the symmetry test; export/import of local progress; WCAG 2.2 AA check in the Phase 2 done criteria; MVP gate (Phases 0–3 are the MVP; re-estimate after); "Virreinato" named in Era 4.
  - Already covered: Caribbean/Pacific/Insular coverage and Afro-Colombian threads (coverage rule added after the qwen3 review); verify Supabase and Cloudflare terms (Phase 0, `docs/licencias.md`).
  - Rejected as factually wrong about the plan: "Era 2 excludes Tairona and Zenú" (both are listed); "six personas but policy says five" (the plan never says five).
  - Rejected on substance: reclassify IGAC to T2/T3 (it is the official cartographic authority, a primary data source); reclassify JEP to T3 (its rulings are primary documents; the plan already requires naming its mandate and never using it alone); extend Conquista to 1492 (no European expedition reached this territory before 1499; to verify in Phase 1); mandatory external historians (Renzo's decision; mitigated in §4.5 and the risk table).
  - Open: law and curriculum facts still unverified by anything with web access. Codex next.
- **Verification:** Provisional (local, no web). Better than qwen3 (more findings, sharper on process) but 2 of 18 findings misread the plan, so local reviews need triage, not blind acceptance.
- **Lesson:** gpt-oss-20b at high effort can loop; use medium and always cap output.
- **Next:** Codex (`gpt-6.2-sol`, medium) after 23:10 for the factual checks; then commit and open the PR.

## 2026-11-29 — Repo bootstrap; gpt-oss:20b download blocked

- **Who:** Renzo + Claude Code, Opus 5.5
- **What:** Ran `new-project`: git, `.gitignore`, `.env.example`, `README.md`, `CLAUDE.md` → `@AGENTS.md`; public repo https://github.com/renzorico/colombian-history-game (public by Renzo's decision; all rights reserved).
- **Why:** Version control before any content or code; git is the agents' message bus.
- **How:** `gh repo create --public --source=. --push`.
- **Result:** Repo live. `ollama pull gpt-oss:20b` failed: `dial tcp 172.64.66.1:443: i/o timeout` to Ollama's blob storage (`*.r2.cloudflarestorage.com`). Plain TCP to that IP also fails from this machine, so the network blocks it; this is not an Ollama bug. Hugging Face is reachable (HTTP 200).
- **Verification:** Not applicable.
- **Next:** Either pull the same weights from Hugging Face (`ollama pull hf.co/ggml-org/gpt-oss-20b-GGUF`) or check the network/VPN; until then `qwen3:14b` is the local reviewer.
- **Update (same day):** Pulled `hf.co/ggml-org/gpt-oss-20b-GGUF` (12 GB) OK, but it returns empty answers in Ollama 0.33. Cause: that GGUF's Ollama template sets `<|channel|>` and `<|message|>` as stop tokens, and gpt-oss opens every reply with them. Removing those stop tokens still gave empty output, and `RENDERER gpt-oss` is not supported by the HF import. Stopped after 3 attempts. The wrong assumption was that this GGUF behaves like Ollama's library model; it is built for llama.cpp. Broken alias removed; the blob is kept for a llama.cpp option.

## 2026-11-29 — Masterplan v0.2: audience, free-tools rule, usage rules, first local review

- **Who:** Renzo (decisions) + Claude Code, Opus 5.5 (Orquestador) + Ollama `qwen3:14b` (independent reviewer, provisional)
- **What:**
  - Decisions by Renzo: name Expedición; audience open to everyone with schools as one entry point; Renzo + independent agents as the only reviewers; free, commercial-use-allowed tools only; repo public for now, private later.
  - Plan changes: two modes (explorador / aula); local-first progress, so no account is needed; Vercel Hobby replaced by Cloudflare Pages (Vercel's free plan is non-commercial); Next.js replaced by Astro (less JS for low-end devices, static fiche pages); usage rules §6.5 (deterministic checks first, model tiers, fallback chain); `gpt-oss:20b` added as a local reviewer.
  - New tool: `ops/bin/local-review.py` runs any review prompt on a local Ollama model.
- **Why:** The Codex review ran out of ChatGPT quota. Waiting 5 hours was not acceptable. A local model from a non-Anthropic vendor keeps the review independent of Claude at zero cost.
- **How:** `ops/bin/local-review.py --prompt ops/prompts/plan-review.md --files MASTERPLAN.md AGENTS.md`, `qwen3:14b`, 7,916 tokens in, 1,575 out, 154 s. Report: `ops/reports/2026-11-29-plan-review-qwen3-14b.md`.
- **Result:** Triage of the qwen3 findings (by Claude, the author; Renzo to confirm):
  - Accepted: missing Pacific and Insular coverage → coverage rule per era and Tumaco–La Tolita added to Era 2; bias panel → campesino persona added, per-era personas allowed; T3 press → inclusion criteria defined.
  - Already covered: third model family in the chain (§6.3); Supabase limits (local-first).
  - Rejected: cut Era 10 (the recent-history rule already keeps it small; dropping the present breaks "until now"); LGBTQ+ and youth personas as base set (kept as per-era options where relevant to the topic).
  - Not checked: the law and curriculum claims (no web access). Left for Codex.
- **Verification:** Provisional (local model, no web). The review was shallow: 6 findings, no factual checks.
- **Next:** Second-opinion review with `gpt-oss:20b`; Codex (`gpt-6.2-sol`, medium) re-run after 23:10 for facts on law and curriculum.

## 2026-11-29 — Masterplan v0.1

- **Who:** Renzo + Claude Code, Opus 5.5 (Orquestador)
- **What:** Created `MASTERPLAN.md` (vision, concept, editorial integrity system, multi-agent roles, stack, roadmap, risks), `BITACORA.md`, `AGENTS.md`.
- **Why:** Start of the project. The plan fixes the rules (sources, neutrality, cross-vendor review) before any content or code exists, so later work can be checked against them.
- **How:** Looked at the reference (Terra, xiuxiuejar.com) to define what this project must not copy. Checked local tooling: Codex CLI 0.167 (ChatGPT login), Ollama with `qwen3:14b`, `qwen2.5:14b-instruct`, `nomic-embed-text`, on an M4 Pro with 24 GB.
- **Result:** Draft plan with 6 open decisions (§11).
- **Verification:** Not verified. Independent review by Codex (`gpt-6.2-astra`, high, prompt `ops/prompts/plan-review.md`) failed partway: ChatGPT plan usage limit reached after ~66k tokens, resets 23:10. No report produced. No fallback to a Claude review, because it would not be independent.
- **Lesson:** One high-effort plan review with web search used the remaining ChatGPT quota. Codex runs need a budget check before starting (add to `ops/bin/` in Phase 0).
- **Next:** Rerun the review after the reset; Renzo answers the open decisions; then Phase 0 (repo setup).
