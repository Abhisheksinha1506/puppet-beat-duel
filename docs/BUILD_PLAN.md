# Build Plan — Puppet Beat Duel

No compiled build; data/scripts/charts/ assets only. Docs decode: 2 songs (Violet Static 124BPM/~91s, Overgrowth 190BPM/~416s), Hard-only charts, strumline0=opponent CPU auto-hit, strumline1=player, warning->devmenu->play flow, health/combo rhythm rules per engine defaults.

Player hits notes with A/S/W/D or arrows inside timing windows; misses drain health -> fail; song end -> S/A/B/C rank. Opponent notes auto-resolve (CPU). Procedural WebAudio replaces the missing music (assets not redistributed). Characters/stages as geometric stand-ins tinted per song.

Files: js/charts.js (real data), data.js (meta/timing), sim.js
(rules), render.js (four-arrow UI), game.js (input+audio clock),
tests/smoke.js (24 checks).
