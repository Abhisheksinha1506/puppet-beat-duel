# Puppet Beat Duel

![Concept art: Two felt puppets duel on stage as glowing arrows stream between them in a violet storm of sound.](docs/concept-art.svg)

Four-arrow rhythm duel between felt puppets on a neon stage, with two fast songs.

> Inspired by an older game. It is not affiliated with or endorsed by that game's creators or rights holders.

**Play it:** https://puppet-beat-duel.vercel.app

![puppet-beat-duel Architecture](docs/architecture.svg)

<details>
<summary>Technical Architecture &amp; Audit Flowchart (Mermaid)</summary>

```mermaid
flowchart TB
    subgraph Entry["1. Entry & Interface (JavaScript/HTML)"]
        UI["charts.js, render.js"]
    end
    subgraph Core["2. Audited Code Modules"]
        Logic["resize, begin, noteY, stage"]
    end
    subgraph Data["3. State, Assets & Integrations"]
        Store["Local Runtime"]
        Audit["[AUDIT] No CI/CD workflow (.github/workflows)"]
    end
    UI -->|"Invokes / Events"| Logic
    Logic -->|"Reads / Writes"| Store
    Logic -.->|"Audit Finding"| Audit
```

</details>

## Features

- **Real charts, not approximations** — `charts.js` is generated
  directly from `songs/violet static/charts/Hard.json` and
  `songs/overgrowth/charts/hard.json`; note times, lanes, sustain
  lengths, and the 30-second Violet Static intro are all preserved
- **Two songs** matching the modpack's free-play list: Violet Static
  (124 BPM, ~91s) and Overgrowth (190 BPM, ~7min)
- **Authentic note resolution** — PERFECT within ±50ms, GOOD within
  ±140ms, auto-MISS past the window; combo multiplier on score;
  health rises on hits and drains on misses
- **Health fail state** — the bar hits zero and the run ends; this
  is the mod's lose condition (health + combo are the only meters
  the engine exposes)
- **Ranked results** — S/A/B/C by weighted accuracy (perfect=1.0,
  good=0.6), max combo and judgment counts shown
- **Per-song staging** — Violet Static gets a purple stage, Overgrowth a
  brown one; opponent/player character colors follow the
  characters' XML color fields (#FFA000/#CD0000 family for Violet Static,
  #6E3800/#00B4E4 for Overgrowth)
- **Procedural audio clock** — WebAudio kick/hat/bassline scheduled
  at each song's real BPM drives the note highway (the modpack's
  music files are not redistributed)

## How to Play / Controls

- **Song select** — click a song on the menu, or press **1** (Violet Static)
  / **2** (Overgrowth); ENTER defaults to Violet Static
- **A / S / W / D** or **arrow keys** — hit notes (Left/Down/Up/Right
  lanes, matching the engine's default bindings)
- Notes scroll down to the bottom receptors; press the matching
  direction as each note arrives — timing windows are generous but
  the Overgrowth chart is dense
- **ENTER** — results/fail screen: back to menu; **1/2** — instant
  replay of either song

If health reaches zero you fail immediately.

## Getting Started / Run

No build step, no dependencies.

```sh
open game/index.html            # macOS
# or
python3 -m http.server 8000     # then http://localhost:8000/game/
```

## Verification

```sh
node game/tests/smoke.js        # 24 headless sim checks
node --check game/js/*.js       # syntax lint (includes charts.js)
```

The smoke suite verifies chart integrity against the source counts
(132/96 and 1589/1447), menu→play flow, perfect/good judgments,
auto-miss on window expiry, combo/health effects, wrong-lane
handling, health-depletion fail, CPU auto-hit, a flawless full-song
run producing rank S, and Overgrowth loading.

## Game Content

- **Violet Static** — 124 BPM, scrollSpeed 2.2, ~91s; 132 player notes
  (73 sustains), 96 opponent notes; player notes begin at ~30s after
  the scripted intro, matching `songs/violet static/scripts/events.hx`
- **Overgrowth** — 190 BPM, scrollSpeed 3.0, ~416s; 1589 player
  notes (454 sustains, 5 type-1 alt-anim notes ~228s), 1447
  opponent notes; bookmarks (Mud Transition, Phase 3, Palace) fall
  inside the chart's event list
- **Judgment model** — perfect ±50ms, good ±140ms, miss beyond;
  score = base + combo bonus; health start 50, +2.2/+1.6 per hit,
  −4.5 per miss
- **Excluded source content** — Shucks (dev-menu stub, no song
  data), aaa/v3 (empty 0-byte chart), Violet Static vocals (needsVoices but
  absent), warning/devmenu screens, all video/shader events

## Project Structure

```
game/
  index.html          canvas shell
  js/charts.js        REAL charts (generated from source JSON)
  js/data.js          song meta, timing windows, health, directions
  js/sim.js           judgment, combo, health, CPU, end states
  js/render.js        strumlines, notes, characters, HUD, results
  js/game.js          input, menu, WebAudio clock
  tests/smoke.js      24-check headless suite
docs/                 build plan, known issues, playtest notes
```

## Roadmap / Known Issues

Known gaps:

- **Sustain notes are tap-only** — notes with `sLen>0` (43 on Violet Static,
  ~450 on Overgrowth) render their tails but don't require holding;
  full sustain mechanics are future work
- **No scripted events** — Violet Static's video clips, camera moves, HUD
  hides, stage-prefix switches, and Overgrowth's phase transitions
  (poop → rose → palace) are not reproduced; charts play straight
  through
- **Overgrowth is long** — ~7 minutes is faithful to the source
  chart; expect a marathon on Hard

Possible extensions: sustain hold mechanics, the warning/devmenu
flow, mid-song character swaps per the Change Character events,
bookmark-driven stage transitions, and free-play listing parity.

## Credits

- Code, art and text in this repository: the project author, with AI assistance.
- The note charts were made by Betasheep28, Kanesucks, Whisper, Bit and coquers_. They are not covered by this repository's MIT licence.

## License

MIT, see [LICENSE](LICENSE). It covers this project's own code, art and text.
