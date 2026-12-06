# Rumble Run — Level Design Bible (research, Dec 2026)

A practical guide for rebuilding the campaign as hand-built, non-linear levels. It condenses published design writing on 3D/2.5D platformers and applies it to Rumble Run's numbers and limits. Sources are cited inline as [S#] and listed at the end. Everything below is written in our own words. Mechanics may be borrowed; layouts, names and looks may not.

**Our constraints (they apply to every rule below):** landscape phone 844×390, touch stick plus jump/spin/slide buttons. Run 9.8 m/s, single-jump apex ≈ 3 m, double jump +2.2 m, running jump clears ≈ 8 m. One camera yaw per section (the stick never remaps). No vehicle rides or chases. Early levels must be fair: a checkpoint every 15–20 s and no pixel-perfect finales.

---

## 1. Core principles

### 1.1 One idea per level, in four beats (kishōtenketsu)
Koichi Hayashida (director of Super Mario 3D Land, co-director of 3D World) built stages on a four-part structure taken from Japanese four-panel comics: introduce, develop, twist, conclude [S1][S2][S3]. Game Maker's Toolkit's analysis showed how a single 3D World stage brings in one gimmick, varies it, twists it, then ends on a final flourish [S2][S4]. Hayashida describes the aim as teaching the concept, letting players "develop their skills", then giving them a "doozy" that turns what they know on its head [S3].

**How Rumble Run applies it.** Each level gets **one signature mechanic**; the world's other mechanics play supporting roles. Lay the beats over the level's checkpoints:

| Beat | Share of level | What happens | Rumble Run example (sliding ledges) |
|---|---|---|---|
| Introduce (ki) | ~15% | Mechanic shown alone, on safe ground, no enemies, failure costs nothing | One ledge slides out over a 1 m drop onto grass |
| Develop (shō) | ~35% | Two or three variations: longer chains, timing pairs, a height change | Ledges in pairs, then rising stairs of ledges over a real gap |
| Twist (ten) | ~30% | The mechanic used in a new way, or combined with one other system | Ledges slide out of a *moving* wall, or a guard shoves you onto a retracting ledge |
| Conclude (ketsu) | ~20% | Short victory lap or exam using everything at moderate difficulty, then the goal | A clean final run of ledges up to the finish gate, apples as a reward line |

Rule: if you can't name a level's mechanic in three words ("sliding ledge stairs", "crumbling rope bridge"), it is not a level yet. That is the cure for "the same game for 26 levels".

### 1.2 Teach without text
- **Safe introduction first.** The first appearance of any hazard must be survivable: low drop, shallow pit, or a pit with a floor under it. Crash's opening beach stage starts calm and safe and only grows hostile as the jungle closes in [S5].
- **Show, then ask.** Let the player *watch* the mechanic before touching it: a fire jet that fires once when the camera reveals it, a crumble plank that drops under a crate before Rumble gets there.
- **Shape the path to explain.** A breadcrumb line of apples drawn along a jump arc teaches distance and timing better than a hint (see §4.1).
- **Fail forward.** If the player fails the intro beat, the result should explain the rule (they fall 1 m and see the ledge retract), not kill them.
- Use `Game.hint()` only for controls (spin, slide, double jump), once per game, never to explain level layout.

### 1.3 Layer danger
Danger grows on one axis at a time: **space** (narrower platform), **time** (shorter window), **consequence** (pit instead of floor), **combination** (add an enemy or second hazard). Change only one of these between consecutive encounters. In the twist beat you may change two at once.

### 1.4 Rhythm, pacing and breathers
Pacing is the ratio of intensity to rest over a stretch of play; a good ramp rises overall but contains many small rests [S6]. Designers plan intensity targets per level up front instead of building "on the fly", which produces no pattern at all [S7]. Without breathers the player stays stressed and can't enjoy either the action or the world [S8]. Academic work on 2D platformers splits levels into **rhythm groups**: short clusters of actions separated by rest points [S9]. Rayman Legends' music levels went further and laid jumps on a musical grid [S10].

**Rumble Run's template (a 60–90 s level):**
- Intensity runs like a sawtooth. Each checkpoint segment (15–20 s) = build → peak → breather. Each peak is a little higher than the last, then there is a dip before the final exam.
- **Rhythm group** = 3–6 actions with no safe stop, for example jump, jump, spin, jump. Between groups, give at least 1.5 s of flat, safe ground (a "landing").
- A **breather** is a wide pad with a checkpoint crate, a few apples or crates to break, and a view of what comes next. Every turn pad of a switchback is a natural breather.
- Use a regular beat. A fire jet cycle of 2.8 s with sliding ledges on 4 s gives a readable pulse. Hazard periods in one section should share a beat (e.g. 2.0 s and 4.0 s), not clash (2.3 s and 3.1 s).

### 1.5 Sightlines and landmarks
Disney's "weenie" is a landmark that pulls visitors forward (Cinderella Castle is the classic one). Scott Rogers brought the idea to game level design at GDC [S11]. Odyssey stages them in sequence: on reaching one landmark the next one appears, and hubs are where several landmarks compete for a choice [S12]. Landmarks need size, form, colour and motion, and must be revealed at the right moment [S12].

- **Every level has one big landmark** visible from the start (a waterfall, a furnace chimney, a clock tower) and the goal sits at or near it. The player always knows "up there / over there".
- **Each checkpoint has a small landmark** (banner, brazier, crystal) so the player recognises progress.
- **Reveal the next challenge from the breather.** Before a hard section, the camera should show its full shape from a safe spot (the 1-3 turn pads do this).
- **Keep the strip between the camera and the play lane clear** of tall props. Put silhouettes behind the lane, not in front of it.

### 1.6 Readability at 844×390
- At a ~13.5 m side camera Rumble is roughly 40–50 px tall. Hazards must read at that size: give them **colour + motion + silhouette**, never colour alone.
- Minimum feature sizes: platforms ≥ 1.5 m deep (lane depth), gaps described by the apple arc, enemies ≥ 1 m tall, projectiles ≥ 0.4 m with a bright core.
- **Telegraph every timed hazard for ≥ 0.4 s** (glow, shake, sound). 1-3 uses 0.45 s for fire and 0.5 s of shake for ledges; keep those as the house standard.
- Depth is hard to judge on a phone. Put a **blob shadow** under Rumble and never require precise *depth-axis* jumps in side view; keep jumps along the screen's x axis, and make lane changes ≥ 2 m wide.
- Thumbs cover the bottom corners. Don't place anything important in the bottom-left 20% (stick) or bottom-right 25% (buttons). The camera lead should push the play area toward the upper-centre of the screen.

---

## 2. Level structure patterns (linear but not straight)

The owner rejected straight corridors. All patterns below keep a **single camera yaw per section** and a clear main path.

| Pattern | Shape | Best for | Notes for Rumble Run |
|---|---|---|---|
| **Switchback climb** | Lanes stacked up a wall, alternating direction, joined by turn pads | Vertical worlds (jungle cliffs, frost, clock towers) | 1-3 proves it works with a fixed yaw. Front/back lanes 4 m deep, turn pads span both. Rise ≤ 1.6 m per step, double-jump steps only when intended. |
| **Vertical shaft** | Short platforms spiralling up a tight space, camera rises | Sky, core, crystal | Camera follows height; keep platforms on the near face so depth doesn't hide them. |
| **Descent** | Reverse switchback going down | Caves, marsh sinks, citadel dungeons | Players can't see down well: use apples and light pools to mark landings; no blind drops > 3 m. |
| **Hub-and-spoke room** | A central breather room with 2–3 short spokes that each hold a key/switch | Temple, clockwork, citadel | Each spoke = one rhythm group + a reward. Hub has the gate and the checkpoint. Keep each spoke under 20 s. |
| **Loop** | The path circles back over or under an earlier area | Factory, clockwork | Players see where they will be later (or were earlier): free landmark. A shortcut opens on the return. |
| **Branch and rejoin** | Easy/low route and hard/high route that meet again | Every world, mid-level | Sonic's routes are best treated as different experiences, not "good route vs bad route" [S13][S14]. Make the high route shorter or richer (relic, gems), the low route safer. Rejoin within ~20 s at a checkpoint. 1-3's lower/upper split is the model. |
| **Optional side path** | A short dead-end off the main line | Every level | Holds crates, gems or a life. Visible from the main path, ≤ 10 s detour. |
| **Secret route** | Hidden path behind scenery, above camera limits, or behind breakables | 1 per level | See §4.3. Crash's opening stage hides an optional route at a fork [S5]. |
| **Gauntlet** | A dense run of rhythm groups with no branching | Twist/exam beats | Max ~20 s, ends at a checkpoint. Never as the first segment. |
| **Arena / lock-in** | Small enclosed space, enemy waves, gate opens | Mid-level spike, bosses | Use rarely (≤ 1 per level, not every level). Waves of 2–4 enemies. |

### 2.1 Making levels feel different
Astro Bot's director said they chose separate levels over an open world because it gave them the most control over variety, and they cut content rather than pad it [S15][S16]. Koizumi describes Mario design as not having one goal or one way to clear [S17]. For each level, decide in advance:

1. **Signature mechanic**, used through all four beats (§1.1).
2. **Unique set piece**: one memorable moment no other level has (collapsing bridge, rising water room, rotating gear room).
3. **Distinct silhouette/space**: the level's overall shape on the route diagram. Vary between climb, descent, loop, hub, wide valley, narrow interior. No two consecutive levels share a shape.
4. **Distinct time of day or light** within a world (dawn / noon / dusk), so the three levels of a world look different.

Retro's team for Donkey Kong Country Returns said they shared a philosophy about the "tempo" a good level needs and which elements to include [S18]. They also noted how much polish a side-scroller needs [S19]. Budget a polish pass per level; it is where the feel comes from.

**Level length:** cut the act padding. A level is done when its idea is done: 60–120 s for a first clear on worlds 1–3, up to ~150 s later. Quality over length [S16].

---

## 3. Enemy placement

### 3.1 Roles (map our enemies onto them)
| Role | Job | Our enemy | Placement rule |
|---|---|---|---|
| **Blocker** | Stands on the path; you must deal with it | Shield guard, spin-only armored sentinel | On flat ground ≥ 4 m long so the player has room to approach and decide. |
| **Patroller** | Moves on a fixed beat; timing puzzle | Boar/beetle/crab ground patrollers | Patrol range should match the platform; the patrol beat is the rhythm. |
| **Chaser** | Closes the distance; forces movement | Patroller in charge mode | Only on ground with an escape (jump, ledge above). Charge triggers within 7 m; leave ≥ 8 m runway. |
| **Ranged** | Controls space from a distance | Drone | Above or behind the lane so shots cross the path at a readable angle; always reachable by jump/stomp or with a clear dodge spot. |
| **Area denial** | Makes a zone dangerous for a while | Bats crossing jumps, fire jets, guards that shove toward drops | Bats fly across the *gap*, not the landing. Bird/bat paths must stay out of jump arcs of routes below them (1-3 rule). |

### 3.2 Combining enemies with terrain
- **Enemy + edge**: a guard that shoves is harmless on flat ground and a real threat beside a drop. Introduce the guard on flat ground first, then beside a low ledge, then beside a pit.
- **Enemy + timing hazard**: a patroller crossing a fire jet makes the player read two clocks. Twist beat only.
- **Enemy as a tool**: a stompable bat that bounces you to a high ledge (stomp bounce 9.5 m/s ≈ apex 1.5 m extra). Great for secret routes.
- **Enemy + crate**: crates block the patroller (it turns at crates); the player can pin it.
- Never place an enemy where the camera hides it on arrival, or right at a landing spot. Leave ≥ 2 m clear landing.

### 3.3 Encounter pacing
- Introduce each enemy type **alone**, on safe ground, in the first level that uses it.
- Encounter size: 1 enemy (worlds 1–2), 1–2 (worlds 3–5), 2–3 (worlds 6–9). Arena waves up to 4.
- No more than one new enemy type per level.
- After a hard combat beat, give a breather before the next platforming beat.

### 3.4 Reward for defeating
- Each defeated enemy drops 1–3 apples (stomp gives more than spin, which rewards the riskier move).
- Optional enemies guard optional rewards: a guard on a side ledge with a mystery crate behind it.
- Defeating every enemy in a level can be a gem challenge (Spyro tied gems to defeating enemies so clearing them became part of completion [S20]).

---

## 4. Collectible placement

### 4.1 Breadcrumb trails that teach
- **Apples trace the ideal path.** A line of apples along a jump arc shows where to jump, how far and how high. Put the first apple of an arc at the take-off point.
- **Arcs use real physics.** Generate arcs from the jump curve (apex ≈ 3 m single, +2.2 m double) so the line is a promise the player can keep.
- **A gap in the apple line means "think".** An arc that ends in mid-air hints at a double jump or a hidden platform.
- Spacing: 1 apple per ~1.2 m on straight runs, 5–7 per jump arc.

### 4.2 Reward detours
- Every side path or high route ends in a **visible reward** placed so the player sees it from the main path before choosing.
- Crash's opening stage ties a gem to smashing every crate and sets up a crate bridge that skilled players can clear with a timed trick [S5]. Use crate clusters as small puzzles: a bounce crate that lifts you to a stack, a metal crate that needs spin, a TNT crate that clears a path when chained.
- **Crate clusters**: 3–8 crates on a breather or side pad. Mix 70% basic, 15% bounce/metal, 10% mystery, 5% special. Never put crates where breaking them drops the player into a pit.
- Letter crates (spelling a word) mirror Donkey Kong Country's four letters per stage, which must all be collected in one run [S21]. Place one letter per segment, at least two of them off the main path, and one in the hardest spot. Letters often sit where a mechanic is used in an unusual way, e.g. jumping *back* after a launch [S21].

### 4.3 Secrets and teasing
Rayman Legends' secrets lesson is practical [S22]:
- **Teach the general rules early** (plants hide paths, breakables at screen edges hide rooms) so later secrets feel fair.
- **Show the secret but block it**: a relic visible above the camera limit or behind bars, reached by a route found elsewhere. Odyssey also places hints you can't reach directly to push players to find a back route [S12].
- **Use audio and motion**: a glint, a sound, a bug crawling up a wall points at a hidden spot.
- **Per-collectible HUD slots** (not just a count) tell players roughly where they missed something [S22]. For Rumble Run: show the relic and letters as slots in the pause screen and on the level card.
- **Be fair**: don't break your own pattern (Rayman's late "extra" secret caused needless replays) [S22].

**The golden relic** (one per level) goes on the **hard branch or secret route**, never on the main path, and always with a visible tease from the main path.

### 4.4 Risk for reward
- The best rewards sit next to danger: an apple arc over a pit edge, a mystery crate on a crumble plank, a letter between two fire jets.
- Never make the risk mandatory for completion of the *level*; only for 100%.

### 4.5 How many per level and the 100% loop
| Item | Count per level | Where |
|---|---|---|
| Apples | 80–140 | 60% on the main path, 40% on side paths and secrets |
| Breakable crates | 25–50 | Clusters of 3–8 on breathers and side paths |
| Mystery crates | 3–5 | Behind optional enemies, on side paths |
| Letter crates | 1 full word | One per segment, 2+ off the path |
| Golden relic | 1 | Hard branch/secret, teased |
| Checkpoint crates | 4–6 | Every 15–20 s |
| Gems (challenges) | 1 per challenge (see §5.4) | — |

**The completion loop:** first clear (finish) → second clear (relic + letters, which needs the hard route) → third clear (gem challenge: all crates, time trial or no-damage). Each step should be possible without the next ones. Show what's missing on the level card.

---

## 5. Challenge and difficulty

### 5.1 Checkpoint spacing
- Worlds 1–3: every 15–20 s of first-time play (owner rule). Worlds 4–7: 20–25 s. Worlds 8–9: 25–30 s, never more than 30 s.
- A checkpoint is always on a wide, safe breather pad, **after** a hard beat, never right before a blind section.
- Respawn on the pad, facing forward, with hazards reset to a safe phase (as 1-3 does).
- Celeste treats each screen as a unit of challenge; its Assist Mode can add checkpoints between screens [S23][S24]. Our segments play the same role as Celeste's screens: short, retryable, self-contained.

### 5.2 Difficulty curve
- **Within a world:** level 1 introduces the world's main mechanics, level 2 develops them, level 3 combines and twists them, and the boss tests them. This is kishōtenketsu again, at world scale.
- **Across the game:** a sawtooth. Each new world opens a little easier than the previous world's level 3 (new mechanics need teaching), then climbs higher.
- **Within a level:** peaks rise across segments; the last segment is the exam, then a short easy run to the goal. **No pixel-perfect finale**: the last 10 s before the gate should be easy.
- Retro's team insisted on keeping challenge as part of the game's identity [S25]. Our audience is a phone player, so keep early worlds gentle and put the hard edge in optional content.

### 5.3 Death cost
- Lose 1 life, respawn at the last checkpoint, keep collected apples and crates up to that point (Crash's checkpoint crates restore broken crates; we keep them so completion isn't punished).
- Letter crates reset only if the player quits the level, not on death (gentler than DKC [S21]).
- Game over just restarts the level from the start with 3 lives. No progress loss beyond the level.
- Quick restart: respawn in under 1.5 s. The death animation is 1.3 s already; don't add more.

### 5.4 Optional harder challenges (gems)
One gem per challenge, 2–3 challenges per level:
- **All crates** (classic Crash white-gem rule [S5]).
- **Time trial** with a par time set at ~85% of a good bot run.
- **No damage** ("Perfect Run" already exists).
- **Gem path**: a coloured-gem route opened by a hidden switch in a *later* level, revisiting an earlier one with a new hard route (hard platforming, no checkpoints inside, short).
- **Relic + all letters in one run.**
Astro Bot's challenge stages were built by taking benchmark levels and multiplying them into harder variants [S26]. Reuse each level's signature mechanic in its gem path rather than inventing new content.

---

## 6. Mechanic catalogue per world

All set pieces are original ideas for Rumble Run. Each lists the signature mechanic for kishōtenketsu. "Mech" = mechanics that fit the theme.

### 6.1 Jungle
Mech: swinging vines; crumbling plank bridges; bounce mushrooms; rolling logs down a slope; slippery mossy stones under falls; carnivorous snap-plants that close on a 3 s beat.
- **1-1 Canopy Steps** — *Signature: bounce mushrooms.* Climb from the forest floor into the canopy on mushrooms of rising height; finale on a giant mushroom with the whole valley in view.
- **1-2 Root Bridge Hollow** — *Signature: vines.* A sinkhole crossed by vines in growing chains; the twist is vines that swing out of phase, so you wait for the partner vine.
- **1-3 Cliff Fortress** — *Signature: switchback climb with crumbling planks* (done: falls, slick stones, collapsing bridge).

### 6.2 Temple
Mech: dart traps from wall slits; pressure plates that open/close gates; rotating stone pillars to stand on; sinking sand floors; falling ceiling blocks that become platforms; mirror beams that light crystals.
- **2-1 Sunstep Courtyard** — *Signature: pressure plates.* A hub courtyard with three spokes; each plate raises a stair of the central ziggurat.
- **2-2 Turning Halls** — *Signature: rotating pillars.* Pillars turn on a beat, exposing a flat side or a spike side; the twist adds a guard that shoves you as the pillar turns.
- **2-3 Sinking Vault** — *Signature: sinking sand.* Sand floors slowly swallow platforms; ceiling blocks fall and become the way up out of the vault.

### 6.3 Factory
Mech: conveyors (with and against travel); crushers; pistons that punch platforms out of walls; magnet cranes that carry crates; steam vents that lift Rumble; sorting chutes.
- **3-1 Belt Junction** — *Signature: conveyors.* A loop layout where belts carry you past the start area; the twist reverses belts with a switch.
- **3-2 Piston Wall** — *Signature: pistons.* A vertical shaft whose platforms are piston heads punching out of the wall in sequence.
- **3-3 Press Line** — *Signature: crushers + steam lifts.* Ride steam updrafts between crusher strokes up a stamping line; finale walks across the tops of the presses.

### 6.4 Sky
Mech: cloud platforms that fade after standing; wind gusts that push sideways; floating islands that bob; updraft columns; spring flowers; air currents that carry apples in the open.
- **4-1 Gust Terraces** — *Signature: wind gusts.* Windsocks telegraph gusts; you jump into the wind early or with it late.
- **4-2 Updraft Spire** — *Signature: updrafts.* A tall open spire climbed on columns of rising air between bobbing islands, with a storm-lit landmark at the top.

### 6.5 Core (machine)
Mech: energy beams that pulse on/off; electrified floor tiles on a pattern; gravity lifts; rotating turbine blades; power cells you carry to doors (no holding attack); moving magnet rails.
- **4-3 Turbine Heart** — *Signature: rotating turbine blades.* Stand on huge slow blades that carry you up and over, dodging beams between them.
- **Baron arena** — use pulsing floor tiles as the arena hazard.

### 6.6 Crystal caves
Mech: glowing crystals that light dark sections when hit; shattering crystal bridges; stalactites that drop when you pass; echo-pulse platforms that appear on a beat; prism beams that become walkable light bridges.
- **5-1 Lantern Grotto** — *Signature: light-up crystals.* Darkness hides platforms; spin crystals to light the next stretch for 6 s.
- **5-2 Glass Ravine** — *Signature: shattering bridges.* Crystal bridges crack after two landings; the twist puts patrollers on them.
- **5-3 Prism Cathedral** — *Signature: light bridges.* Rotate prisms (spin) to aim a beam that becomes a bridge across a vast cavern.

### 6.7 Frost
Mech: ice floors with low friction; snowballs rolling down slopes; icicles that fall; freezing water that hardens when a cold wind blows; snow drifts that slow you; ice blocks you push with spin.
- **6-1 Drift Ledges** — *Signature: ice floors.* Short icy ledges ending at snow drifts that stop you; the twist removes the drifts.
- **6-2 Frozen Cascade** — *Signature: freezing water.* A waterfall freezes into steps on a cycle; climb during the freeze.
- **6-3 Rolling Ridge** — *Signature: snowballs.* A descent with snowballs rolling past; duck into alcoves, then ride the slope down past them. (A rolling hazard, not a chase.)

### 6.8 Marsh
Mech: lily pads that sink when stood on; bubbling gas vents that launch; murky water you can wade slowly; firefly swarms that mark safe spots in fog; root bridges that grow when a bulb is hit; bog frogs that tongue-pull.
- **7-1 Firefly Fen** — *Signature: firefly guides.* Thick fog; fireflies gather over solid ground.
- **7-2 Rootknot Maze** — *Signature: growing roots.* Hit bulbs to grow root bridges; a small hub with three branches, roots shrink after 8 s.
- **7-3 Gasbubble Sink** — *Signature: gas vents.* A descent and climb out of a sinkhole on gas launches timed with sinking pads.

### 6.9 Clockwork city
Mech: rotating gears to ride; clock hands as sweeping platforms; hammers on a beat; rooftop gaps with awnings that bounce; time switches that freeze moving parts for 5 s; pendulums.
- **8-1 Rooftop Bells** — *Signature: bounce awnings.* A rooftop run where bell strikes mark the beat of every hazard.
- **8-2 Gear Tower** — *Signature: gears.* A switchback inside a tower where whole floors rotate.
- **8-3 Clockface Climb** — *Signature: clock hands.* Climb the face of a giant clock riding its hands; the twist is the time switch that freezes them.

### 6.10 Citadel (final)
Mech: everything returns as a remix; lava moats; portcullises on timers; collapsing walkways; turret cannons; banners as rope swings.
- **9-1 Citadel Finale** — *Signature: remix.* Each segment revisits one world's signature mechanic in a citadel skin, ending in the arena. Keep it fair: checkpoint per segment, last 10 s easy before the gate.

---

## 7. Aesthetics and readability

### 7.1 Colour language
- **Walkable** surfaces: warm, light, saturated tops with a clear rim (grass cap, light stone). **Non-walkable**: darker, cooler, desaturated vertical faces and backdrops.
- **Danger** is always red/orange with motion (fire, spikes, crumble tint). **Interactive helpers** (bounce, updraft, light bridge) are cyan/teal with a pulse. **Collectibles** gold/yellow. Never use danger red for decoration in a world.
- Value contrast matters more than hue at phone size: the play lane should be the brightest value band on screen, the backdrop the dimmest.

### 7.2 Layers and depth
1. Play lane (full saturation, sharp).
2. Near scenery behind the lane (slightly darker).
3. Mid backdrop: silhouettes (trees, towers) 30–60 m away, tinted toward fog colour.
4. Far backdrop: sky, mountains, the big landmark, strong fog.
Use fog to push layers 3–4 back. Bloom only on emissive helpers and collectibles, not on the whole frame.

### 7.3 Palettes (hex) and landmarks
| World | Walkable top | Wall / side | Backdrop / fog | Accent (helpers) | Danger | Light | Landmark |
|---|---|---|---|---|---|---|---|
| Jungle | `#7FC64A` grass, `#C9A46B` plank | `#5B4A3A` | `#9FD6C8` fog, `#2E5E4E` far | `#3FE0D0` | `#FF5A2E` | warm `#FFE3A3` | Giant waterfall over a ruined gate |
| Temple | `#E8C88E` sandstone | `#9C6B45` | `#F2C98A` haze | `#4FD8E8` | `#E8452C` | low sun `#FFC98A` | Stepped ziggurat with a sun disc |
| Factory | `#B8BEC6` steel tread, `#F2B33D` hazard stripe | `#4A4F57` | `#6E6A66` smog | `#5CF0FF` | `#FF6A1A` | sodium `#FFB869` | Twin smokestacks with a lit furnace mouth |
| Sky | `#FFFFFF` cloud, `#9ED37A` island grass | `#C9B79A` | `#8EC9FF` sky, `#D9EEFF` fog | `#FFE36E` | `#FF5470` | bright `#FFF6E0` | Spiral spire piercing a storm ring |
| Core | `#7D8BA3` plating | `#2B3140` | `#141824` | `#38F3FF` | `#FF3B6B` | cool `#9FC7FF` + rim cyan | Pulsing reactor sphere |
| Crystal | `#6E6A8C` rock with `#B6F0FF` veins | `#2D2944` | `#1A1630` | `#7CF7FF` | `#FF4FA3` | crystal glow `#A98CFF` | Huge prism cathedral column |
| Frost | `#F3F8FF` snow, `#BFE6FF` ice | `#6E8FA8` | `#CFE3F2` | `#7FE9FF` | `#FF6B4A` | cold `#E4F1FF` | Frozen waterfall with an ice arch |
| Marsh | `#8DA65A` moss, `#7A5E3E` root | `#3E4A34` | `#5F7564` fog | `#C7FF6B` fireflies | `#FF7A3D` | dim green `#CFE8B0` | Giant dead tree with glowing hollow |
| Clockwork | `#C99A5B` brass, `#A35D4A` roof tile | `#4B3B33` | `#E9B98A` dusk, `#5A4C6E` far | `#5FE3D4` | `#FF4B3E` | dusk `#FFB98A` | Huge clock tower face |
| Citadel | `#8E8A94` flagstone | `#3A3440` | `#2A1E2E`, lava glow `#FF7A2A` | `#FFD34D` | `#FF3A1F` | fire under-light `#FF9A5A` | Rustbite's tower crowned with a gear |

Within a world, vary light per level: level 1 morning (bright, light fog), level 2 midday or interior, level 3 dusk or storm (higher contrast, warmer key, stronger fog).

---

## 8. Pre-ship checklist (per level)

**Concept**
- [ ] The signature mechanic fits in three words and appears in all four beats (intro, develop, twist, conclude).
- [ ] One unique set piece no other level has.
- [ ] Route diagram shape differs from the previous level's.

**Teaching and flow**
- [ ] Every new hazard/enemy is introduced alone and survivably.
- [ ] No text needed to understand the layout; hints only for controls.
- [ ] Rhythm groups ≤ 6 actions; ≥ 1.5 s safe ground between groups.
- [ ] Intensity graph sketched: rising sawtooth, breather before the exam, easy last 10 s.

**Fairness (phone)**
- [ ] Checkpoints every 15–20 s (world 1–3) on wide pads; each respawns on its pad with hazards in a safe phase.
- [ ] Every timed hazard telegraphs ≥ 0.4 s with colour + motion.
- [ ] No precise depth-axis jumps; lane changes ≥ 2 m.
- [ ] Nothing important in the thumb zones; camera lead shows the next few moves.
- [ ] One camera yaw per section; tested with the touch stick at 844×390.
- [ ] No blind drops > 3 m; every landing visible before the jump.

**Enemies**
- [ ] Each enemy has a role; ≥ 2 m clear landing beside it.
- [ ] Flying paths don't cross jump arcs of routes below.
- [ ] Defeats drop rewards; optional enemies guard optional rewards.

**Collectibles**
- [ ] Apple arcs match real jump physics.
- [ ] Relic on the hard branch/secret, teased from the main path.
- [ ] All letters reachable in one run; 2+ off the main path.
- [ ] Every side path ends in a visible reward; detours ≤ 10 s.
- [ ] Counts within §4.5 ranges; `RR.audit()` shows no floating objects.

**Art**
- [ ] Walkable vs non-walkable reads at a glance (squint test at phone size).
- [ ] Main landmark visible from the start; small landmark at each checkpoint.
- [ ] Palette follows the world table; danger colour used only for danger.
- [ ] No tall props between the camera and the lane.

**Testing**
- [ ] Bot clears every route with 0 deaths; all checkpoints and the finish gate verified.
- [ ] Recorded run plus route diagram and elevation profile delivered.
- [ ] Owner played it on the phone and approved before the art pass.

---

## Sources

- [S1] Engadget, "This is why 'Mario' levels are brilliant" (on GMTK's 3D World analysis): https://www.engadget.com/2015/03/17/super-mario-3d-world-design/
- [S2] MCV UK, "Nintendo's level design secrets in four steps": https://www.mcvuk.com/development/video-nintendos-level-design-secrets-in-four-steps
- [S3] Game Developer, "Captain Toad and the core of Nintendo game design": https://www.gamedeveloper.com/design/captain-toad-and-the-core-of-nintendo-game-design
- [S4] Kotaku, "What made Super Mario 3D World so great": https://kotaku.com/what-made-super-mario-3d-world-so-great-1691916400 ; GMTK video: https://youtu.be/dBmIkEvEBtA
- [S5] PlayStation Blog, "Classic Levels Deconstructed: N. Sanity Beach": https://blog.playstation.com/archive/2017/06/27/classic-levels-deconstructed-the-hidden-complexity-behind-the-colourful-excess-of-crash-bandicoots-n-sanity-beach
- [S6] Game Developer, "Trinity Part 6: Intensity Ramps": https://www.gamedeveloper.com/design/trinity-part-6-intensity-ramps
- [S7] Game Developer, "Gameplay Fundamentals Revisited Part 2: Building a Pacing Structure": https://www.gamedeveloper.com/design/gameplay-fundamentals-revisited-part-2-building-a-pacing-structure
- [S8] Game Developer, "Level Design First Blocks Part 2: Level Design Theory": https://gamedeveloper.com/design/level-design-first-blocks-part-2-level-design-theory
- [S9] Smith et al., "Rhythm-based level generation for 2D platformers" (rhythm groups): https://expressiveintelligence.github.io/papers/smith-sandbox-08.pdf
- [S10] Designing Sound, interview with François Dumas on Rayman's music levels: https://designingsound.org/2017/12/06/rayman-fun-sound-music-an-interview-with-francois-dumas/
- [S11] Boing Boing, Scott Rogers GDC talk "Everything I learned about level design I learned from Disneyland": https://boingboing.net/2009/03/27/gamedesign-lessons-f.html
- [S12] Game Developer, "What Mario Learned from Mickey Mouse, Part 3: Decision Making and Weenies": https://www.gamedeveloper.com/design/what-mario-learned-from-mickey-mouse---part-3-decision-making-and-weenies
- [S13] "A Quick and Dirty Path Analysis of Sonic the Hedgehog": https://griminpink.substack.com/p/a-quick-and-dirty-path-analysis-of
- [S14] Game Developer, "10 ways in which Sonic the Hedgehog wasn't about speed": https://www.gamedeveloper.com/design/10-ways-in-which-sonic-the-hedgehog-wasn-t-about-speed
- [S15] GamesRadar, "Astro Bot almost went open world…": https://gamesradar.com/games/platformer/astro-bot-almost-went-open-world-but-opted-for-80-planets-instead-because-that-led-to-the-most-control-over-the-games-variety
- [S16] 80.lv, "Astro Bot dev explained why the creators decided to make it short": https://80.lv/articles/astro-bot-dev-explained-why-the-creators-decided-to-make-it-short
- [S17] My Nintendo News, Motokura & Koizumi GQ interview: https://mynintendonews.com/2017/10/25/nintendos-kenta-motokura-yoshiaki-koizumi-discussed-super-mario-odyssey-with-gq/
- [S18] Iwata Asks, Donkey Kong Country Returns: https://iwataasks.nintendo.com/interviews/wii/donkey-kong-country-returns/0/1
- [S19] Nintendo World Report, Retro's GDC 2011 talk: https://nintendoworldreport.com/feature/25644
- [S20] itch.io, "Explaining progression types using the Spyro series": https://itch.io/blog/773354/game-systems-blog-post-1-explaining-progression-types-using-the-spyro-the-dragon-series
- [S21] MarioWiki, KONG Letters: https://www.mariowiki.com/KONG_Letters ; GamesRadar Tropical Freeze collectible guide: https://gamesradar.com/donkey-kong-country-tropical-freeze-kong-letter-and-puzzle-piece-locations-guide
- [S22] Game Developer, "Secrets design in Rayman Legends": https://www.gamedeveloper.com/design/secrets-design-in-rayman-legends
- [S23] Wikipedia, Celeste: https://en.wikipedia.org/wiki/Celeste_(video_game)
- [S24] Game Developer, "Celeste's remarkably granular assist options": https://gamedeveloper.com/design/check-out-i-celeste-s-i-remarkably-granular-assist-options
- [S25] Siliconera, "It was extremely important to make Donkey Kong Returns challenging": https://www.siliconera.com/it-was-extremely-important-to-make-donkey-kong-returns-challenging/
- [S26] Ungeek, "Astro Bot director explains how Team Asobi made the difficult bonus levels": https://ungeek.ph/2024/10/astro-bot-director-explains-how-team-asobi-made-the-difficult-bonus-levels-and-playable-credits

*Source caveat:* several summaries (S1, S2, S4) are second-hand reports of Hayashida's ideas and GMTK's video; the original 2012 interview was not available. Fan analyses (S13) are opinion. Numbers in this document that are Rumble-specific (timings, counts, palettes) are our recommendations, not taken from the sources.
