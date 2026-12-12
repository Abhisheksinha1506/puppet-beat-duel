// Songs/charts are the REAL Hard charts from the modpack (charts.js,
// generated from songs/*/charts/*.json). Meta from songs/*/meta.json.

(function (root) {
'use strict';

const SONGS = {
  violetstatic: {
    name: 'Violet Static',
    artist: 'Betasheep28 / Kanesucks / Whisper / Bit / coquers_',
    bpm: 124,
    scrollSpeed: 2.2,
    color: '#FFA000',
    stage: 'violetstatic',
    opponent: 'Puppet Fuzz',
    playerChar: 'Marlow (dark)',
    approachMs: 1600,     // derived: ~3500/scrollSpeed
    durationMs: 91000,
  },
  overgrowth: {
    name: 'Overgrowth',
    artist: 'Kanesucks et al.',
    bpm: 190,
    scrollSpeed: 3.0,
    color: '#6E3800',
    stage: 'poop',
    opponent: 'Mud Warrior',
    playerChar: 'Rose Overgrowth',
    approachMs: 1170,
    durationMs: 423500,
  },
};

const TIMING = {
  perfect: 50,    // ms
  good: 140,      // ms  (four-arrow hit window)
  missLate: 140,  // note counts as missed after time+this
};

const HEALTH = { start: 50, max: 100, min: 5, hitGain: 2.2, missLoss: 4.5 };

// direction ids in chart JSON: 0=left 1=down 2=up 3=right (FOUR-ARROW convention)
const DIRS = [
  { key: 'ArrowLeft',  keys: ['a'],        label: 'LEFT',  color: '#c33d3d' },
  { key: 'ArrowDown',  keys: ['s'],        label: 'DOWN',  color: '#3d8a3d' },
  { key: 'ArrowUp',    keys: ['w'],        label: 'UP',    color: '#3d5dc3' },
  { key: 'ArrowRight', keys: ['d'],        label: 'RIGHT', color: '#c3a03d' },
];

root.JII_DATA = { SONGS, TIMING, HEALTH, DIRS };
})(typeof window !== 'undefined' ? window : globalThis);
