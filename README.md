# My World — District 01

A personal spatial sketchbook for exploring a fictional civilization. This public repository contains synthetic architecture and tools only, not private personal records or evaluations.

## Explore
```sh
python3 -m http.server 8000
```
Open http://localhost:8000 in a WebGL-capable browser. The viewer loads pinned Three.js modules from jsDelivr (internet access required). Choose one of six locations, orbit and zoom, or walk using WASD / arrow keys and drag (touchscreen direction buttons). Initial geometry is a blockout, not a final artistic render.

## Blender
```sh
blender --background --python-exit-code 1 --python blender/build_world.py
```
Outputs: dist/district-01.blend (editable objects and cameras), dist/district-01.glb (portable geometry), dist/district-01.png (render). The GitHub Actions build generates the same outputs; see the Actions run for artifact downloads.

## Structure
- world.json: single scene source in metres, Z up.
- index.html / viewer.js: interactive browser preview.
- blender/build_world.py: Blender construction, render and export.
- tests/check_world.py: scene validity checks.

## District 01: a city of open questions
A canal divides reading rooms and ateliers from a public forum. A market and workshops flank the forum; a terraced ascent leads to a library, observatory and discussion hall. These locations are hypotheses to explore, not a finished utopia. The project grows by revising places, comparing versions, and asking how different people experience the same space. Population, detailed interiors, high-fidelity materials and social dynamics are not yet implemented. No accounts, analytics or private data imports.
