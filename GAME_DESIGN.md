# GAME_DESIGN — Expedición

Status: v0.2, 2026-11-30 (see §0 for what changed). v0.1 drafted 2026-11-29, after Renzo's feedback on prototype v0 ("a flat map with dots and a/b/c cards is not a game"). MASTERPLAN covers trust and process; this file covers why people keep playing. Changes are logged in `BITACORA.md`.

---

## 00. v0.3 rewire (Renzo, 2026-11-30): supersedes §0 where they conflict

Feedback on the comic slice with a walking character: "too childish, movement weird and counterintuitive". The game is for **adults who want to learn Colombian history**; the character was meant as personality, not as playing in first person.

| Topic | Decision |
|---|---|
| Audience | Adults. Students are not a design driver. |
| Protagonist | **The map**, not an avatar. No character creator, no walking. |
| Look | **3D cinematic relief + living data atlas**: real terrain (Andes, rivers, coasts) with dramatic light and camera flights, plus lenses (peoples, population, routes, economy…) and a timeline to scrub through time. |
| Core loop | **Investigation**: each era poses a question; explore the map, open places and documents, weigh evidence and sources, reach a conclusion; solving unlocks the next era and the map changes. |
| Decisions | Moments where you choose as a real historical actor would have (strategy, never combat), then compare with what they actually did and why. |
| Kept | The 7 seasons (§0.2) and fog-of-war discovery. |
| Dropped | Avatar, character creator, outfits, point-and-walk, comic style. The code stays in git history for reference. |

## 0. v0.2 decisions (Renzo, 2026-11-30): superseded in part by §00

Feedback on the Lámina Corográfica build: "too editorial and old-fashioned, like a book". The game must feel like a videogame you are inside of, welcoming, fluid, with scenes, not text cards.

| Topic | Decision |
|---|---|
| Visual style | **Comic ink** (cómic de tinta): bold outlines, flat colour, speech bubbles, cinematic panels. Palette and line details mutate by season (§0.2). Replaces the watercolour plate world. |
| Player | **A present-day young Colombian you design** (face, skin tone, hair, build). They wake up in each era; **clothes change to fit the era**, earned as part of the story. |
| Opening | You wake up somewhere unknown with no idea why. Clues and answers pull you forward (mystery structure kept from v0.1). |
| Scenes | Real scenes, not text pop-ups: animated comic panels, camera moves, characters on screen, dialogue with choices, smooth transitions. |
| Conflict | **Strategy, not combat**: negotiate, flee, warn, defend, ally. Each choice then shows what really happened and why. Violence shown honestly, never scored. |
| Branching | **Your path changes, history doesn't**: choices change what you see, whom you meet and which perspective you live. Historical outcomes stay true. |
| The map | There was no "Colombia" at the start. The map is redrawn at every major change (peoples' territories, coastlines, Nuevo Reino, Gran Colombia, the federal states, Panamá, today), and the redraw is a story moment. |

### 0.1 What stays from v0.1

The promise (discover and draw the map of history), mysteries per chapter, travel by routes and jornadas, láminas with rarity, deducción, the sourcing rules of MASTERPLAN §4.

### 0.2 Seasons (approved by Renzo, 2026-11-30)

| Season | Years | The map | Style shift |
|---|---|---|---|
| 1 · Tierra sin nombre | first peoples to 1499 | No borders: peoples, rivers, sacred places; older coastlines in deep time | Warm earth and jungle greens, organic brush line |
| 2 · El encuentro | 1499–1550 | Coast first "drawn" by outsiders; new names over old ones | Two palettes colliding; harsher steel tones enter |
| 3 · Nuevo Reino | 1550–1810 | Audiencia, Virreinato, provinces, caminos reales, palenques | Ochre and indigo, fine hatching inside the comic |
| 4 · Independencias | 1810–1831 | Juntas, then Gran Colombia with Venezuela, Ecuador, Panamá | Gunpowder greys, banners in many colours |
| 5 · Repúblicas | 1831–1903 | Nueva Granada, Confederación, Estados Unidos de Colombia, 1886, Panamá leaves | Printing-press reds and blacks, newspaper texture |
| 6 · Siglo XX | 1903–1991 | Departments, railways, coffee axis, cities grow | Halftone dots, photo-era comic |
| 7 · Hoy | 1991–present | Today's map, data layers | Clean contemporary colour (data and documented facts only) |

### 0.3 Other decisions (2026-11-30)

- **Main audience: curious adults**; students are secondary (PRODUCT.md).
- **Build on the current slice**, don't restart: add movement and exploration to the comic engine.
- **Movement: point and walk.** Tap a spot and the character walks there through scenes with depth; tap people to talk, objects to examine; story beats stay as cutscenes between explorable scenes.
- **Depth for adults:** real objects to examine (zoom, find details, the source behind them), conversations that show different perspectives, and puzzles that use clues and objects. Sources travel with the objects ("¿Cómo lo sabemos?" stays mandatory, MASTERPLAN §4).
- **Length: mixed.** A 15–20 minute main path per chapter, with optional deeper exploration.
- **Audio:** ambient sound per place plus a musical theme per season, from free or own material, mutable.

- The first awakening is in the **deep past, before any "Colombia"**: Season 1 opens there.
- The character creator asks **él or ella**; all text adapts.

### 0.4 Vertical slice v2: "El despertar" (Season 1, chapter 1), to build next

1. **Prologue, today:** a museum room in Bogotá; the player designs their character there; touching an ancient stone tool triggers the jump.
2. **Awakening:** cold open plain on the high savanna, no roads, no names; large animals in the distance. Comic panels with camera moves, not text cards.
3. **First people:** a group of hunter-gatherers near rock shelters; communication by gestures; choices (follow, hide, offer help) change the path, not history.
4. **Clue and mystery:** a stone tool like the museum's opens the chapter mystery (e.g. "¿Quiénes llegaron primero, y cómo?").
5. **Map moment:** the unnamed land, then today's borders appear as a faint ghost and vanish: "Aquí todavía no existe Colombia".

All content is drafted from general knowledge and labelled unverified until it passes the claim pipeline (sites to research: El Abra, Tibitó, Tequendama).


> **"Colombia está por descubrir. Cada época esconde un misterio. Resuélvelos y dibuja el mapa de su historia, de la niebla a hoy."**

The player starts with a map that is almost blank: old paper, fog, a coastline. By the end, they have **drawn the whole country across 12,000 years with their own hands**. The completed map is the trophy, and it is personal: it shows the routes they travelled, the places they found and the mysteries they solved.

Three hooks, each a reason to come back:

1. **Curiosity:** every chapter opens with a mystery question that you can only answer by exploring.
2. **Completion:** fog to cover, láminas to collect, a map with a % that grows.
3. **Mastery:** tough retos, rare láminas, a final "expediente" per chapter that proves you understood it.

## 2. The player fantasy

You are a **cartógrafo/a del tiempo** of the "Comisión del Tiempo" (inspired by the 1850s Comisión Corográfica that first mapped the country). You do not read about history: you **travel through it**, reach places, meet witnesses, read documents and redraw the map as it was.

## 3. Core loop (one session ≈ 10–15 min)

```
Chapter mystery  ->  travel  ->  reveal  ->  clue  ->  reto  ->  reward
      ^                                                       |
      |------------- deducción: solve the mystery <-----------|
                              |
                    the map transforms: next era
```

1. **Mystery.** A short animated opening poses the chapter's question, e.g. *"¿Existió El Dorado?"*
2. **Travel.** Your expedition token moves **along real routes** (rivers, caminos reales, coasts) from place to place. Travel takes *jornadas* (a small budget per chapter), so choosing where to go matters.
3. **Reveal.** Arriving at a place lifts the fog around it with an ink-drawing animation: mountains, rivers and names appear as if sketched in real time.
4. **Clue (pista).** Each place holds a scene: a witness, a document or an object. Reading it gives a clue card for the mystery.
5. **Reto.** Each clue is unlocked by a short challenge, varied by type (§5).
6. **Reward.** Lámina (with rarity), map % up, sound, small animation. Streaks for consecutive correct answers.
7. **Deducción.** With enough clues, you build the answer: pick the clues that explain the mystery and reject false ones (cause-and-consequence reasoning, not a/b/c).
8. **Transformation.** The answer unlocks the next chapter, and the map visibly **mutates** into the next era: borders, cities, roads and names change before your eyes.

## 4. The living map (the main character)

The map is never static. It changes with the year and with what the player has discovered.

| Layer | Changes how |
|---|---|
| **Fog / paper** | Starts covered; lifts where you travel and discover. Never comes back. |
| **Landscape** | Era-specific: e.g. larger páramos and different fauna in Era 0, forest cover changing over centuries. |
| **Peoples and territories** | Prehispanic territories (Muisca, Tairona, Zenú…) appear as named, textured regions, not modern borders. |
| **Routes** | Animated lines: Quesada up the Magdalena, the 1819 campaign through the Llanos and Pisba, the Camino Real, railways, roads. |
| **Settlements** | Cities appear at their founding date with a stamp animation; some disappear. |
| **Borders** | Morph through time: Nuevo Reino, Virreinato, Gran Colombia, Nueva Granada, Estados Unidos de Colombia, 1886, Panamá separating in 1903, today's departments. |
| **Names** | Toponyms of the time: Bacatá, Santafé, Santafé de Bogotá, Bogotá. |
| **Time scrubber** | A "río del tiempo" at the bottom: dragging it morphs every layer smoothly. |

Visual language: ink on paper. Things are **drawn in** (stroke animation), **stamped** (cities), **washed** in (watercolour fills for territories), **torn or folded** (border changes). Small ambient life: river shimmer, drifting clouds over the Andes, birds, boats moving on the Magdalena.

## 5. Retos: varied, short, inside the world

No more a/b/c as the default. Each reto is a small interaction tied to the place:

| Reto | Interaction | Skill |
|---|---|---|
| **Fuente** | Read a real document fragment; tap the words that reveal who wrote it and when | Evidence |
| **Voces** | Three witnesses describe the same event; match each testimony to who said it | Perspective |
| **Línea** | Drag events onto the time river in order | Chronology |
| **Hilo** | Connect causes to consequences with string, like a detective board | Cause and consequence |
| **Mapa** | Drop a city, route or territory where it belongs on the map | Historical geography |
| **Dato** | Read a chart or census table and answer from it | Data literacy |
| **Objeto** | Inspect a 2D object (an orfebrería piece, a coin, a map) and find details | Observation |

Difficulty adapts: 3 levels per reto (explorer, student, expert). Mistakes cost nothing but a streak; the explanation always appears.

## 6. Rewards and progression (the dopamine, done honestly)

- **Láminas with rarity:** común (places, events), rara (people, objects), **legendaria** (primary documents and iconic objects, gold foil effect). Shown in a physical-feeling album with pages per era.
- **Map completion %** per era and total; the full map is the end trophy and can be exported as a poster.
- **Expedientes:** each solved mystery becomes a dossier with the player's own clues, a real takeaway they can show a teacher.
- **Rangos:** Aprendiz → Explorador/a → Cartógrafo/a → Comisionado/a del Tiempo.
- **Logros:** e.g. "Navegante del Magdalena" (travel the whole river), "Todas las voces" (finish every Voces reto in an era).
- **Streaks and daily expedition:** one short daily reto from a random era, optional.
- **Sound:** pen scratch on reveal, stamp on lámina, a short chord on solving a mystery. All mutable.

Rules: no loot boxes, no fake scarcity, no punishment for stopping. Rewards reflect understanding, never just clicking.

## 7. Narrative structure: 11 chapters, 11 mysteries (draft)

Each chapter is one era, with a mystery that leads to its big idea. The questions are open, never loaded.

| Ch. | Era | Mystery (draft) |
|---|---|---|
| 0 | Primeros pobladores | ¿Cómo llegaron los primeros humanos hasta aquí, y qué encontraron? |
| 1 | Primeras aldeas | ¿Por qué alguien dejaría de moverse y se quedaría en un lugar? |
| 2 | Sociedades prehispánicas | ¿Existió El Dorado? |
| 3 | Conquista | ¿Cómo pudieron unos pocos cientos de españoles llegar al corazón muisca, y qué costó? |
| 4 | Nuevo Reino | ¿Quién sostenía realmente el Nuevo Reino: el oro, la Iglesia, la gente esclavizada, los pueblos indígenas? |
| 5 | Independencias | ¿Por qué una pelea por un florero terminó en una guerra de diez años? |
| 6 | Siglo XIX | ¿Cómo perdió Colombia a Panamá? |
| 7 | 1903–1946 | ¿Qué pasó en la zona bananera en 1928, y por qué no hay una sola cifra? |
| 8 | La Violencia | ¿Por qué el 9 de abril de 1948 cambió el país? |
| 9 | 1974–1991 | ¿Cómo se escribió una nueva constitución en medio de la violencia? |
| 10 | Desde 1991 | ¿Qué es Colombia hoy? (data and voices only, per the recent-history rule) |

Chapter 2 → 3 is a natural first slice: El Dorado links the Muisca world and the conquest, has strong visuals (Guatavita, the Balsa Muisca), clear movement (the Magdalena), and an honest twist: the "gold city" was a misreading of a ceremony.

## 8. What this changes in the build

- **Map renderer:** keep MapLibre for geography, add a WebGL/Canvas overlay layer for fog, ink-drawing reveals and animated routes. Optional later: PixiJS for ambient life (MIT).
- **Content model:** claims (MASTERPLAN §4) stay the unit of truth. Add `places`, `routes`, `territories` (with date ranges), `clues` and `chapters` that reference claims. Every clue shown in the game resolves to verified claims.
- **Retos** become components that take claims and sources as input.
- **Progress** stores fog state, route history, clues and expedientes (still local-first).

## 9. Vertical slice v1 (next build)

One chapter, done properly, to test fun before scaling:

- Opening mystery animation.
- Fog of war over a stylized map; expedition token travelling along rivers with jornadas.
- 6–8 places, each with a scene, a clue and a varied reto (at least Fuente, Voces, Mapa, Hilo).
- Deducción board to solve the mystery.
- Map transformation into the next era at the end.
- Lámina rarity, sound, map %.

Success test: Renzo and 2–3 others play 15 minutes without being asked and want to continue.
