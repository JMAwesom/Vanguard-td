# Animation check

Headless regression for the hybrid animation layer (`src/game/rigMotion.ts`).

```
npm run dev                         # terminal 1
node tools/anim-check/run.cjs on    # terminal 2 (needs `playwright` + Chrome; set PLAYWRIGHT_PATH/CHROME_PATH if needed)
node tools/anim-check/run.cjs off   # same run without the motion layer, to compare
```

Reports `allSnaps` (largest single-frame rotation of arms/head/torso per rig, degrees), `nan` (must be 0)
and `plant` (average off-hand distance from the foregrip; lower is better). A new snap above ~35 deg is a bug.
