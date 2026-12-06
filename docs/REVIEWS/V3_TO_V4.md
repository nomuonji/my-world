# Visual review — V3 to V4

## Evidence
- V3 desktop/mobile actual render captures: [browser CI](https://github.com/nomuonji/my-world/actions/runs/47664881342).
- V3 Blender editable files, GLB and renders: [build CI](https://github.com/nomuonji/my-world/actions/runs/47664881276).
- Commit inspected: c1ef0d5241615c40e57dfcaa0110fd53fa3cd971.

## Observed defects
- B03/B08/V05: rectangular, isolated settlement plinth and repeated building profiles; the nature scene uses huge primitive boulders that look like a wall.
- B10/C04: repeated water stripes and uniformly smooth surfaces make the scenes read as a model.
- D01/B01: study roof occupies much of the frame; foreground objects do not sufficiently frame the outside.
- V03: geometry differs among all three concepts, but shared bland ground and building profiles weaken visual contrast.
- V13/V15: comparison is technically possible, but no owner acceptance is recorded.

## V4 changes and verification target
- Shared triangulated landscape, a flat walkable core with a shaped coastline and different terrain profiles.
- More distinct roof forms, entrances, porches, paving, repair patches and small objects; less repetitive water animation and material grain.
- Adjust study geometry and camera. Preserve viewpoint routes and all four concept choices.
- Retain separate actual screenshots, Blender outputs and baseline; compare study/forum/overview on both desktop and mobile.
- These are still provisional visual studies. Do not mark aesthetic or owner-dependent items as passed on CI success alone.

## V4 results and remaining gates

- [V4 desktop/mobile browser captures](https://github.com/nomuonji/my-world/actions/runs/47666635660): success. Actual screenshots inspected: the study foreground and landscape improved; the sky dome clipped at the far plane in some views. A camera-centred sky fix was made in d6c31272e0a046b2363a28a617329d11ec5500f8.
- [V4 live asset verification](https://github.com/nomuonji/my-world/actions/runs/47667156247): success for navigation revision 7bc0e91d72b3b69ab21e2409bba6e881d784fd0e.
- Navigation check executed against real scene geometry: nature 7/7 viewpoints, 19,064 reachable cells; festival 7/7, 19,331 cells; memory 7/7, 18,698 cells. Desk, building, watercourse and boundaries reject movement. This is a ground-route check, not a full 3D physics simulation.
- The comparison UI now separates ideal-world fit and visual appeal, both 0–4 or unassessed, with an optional reason. Local storage only; no owner ratings have been supplied or inferred.
- Open: stylistic quality and conceptual identity remain inadequate for a finished world, especially the uniform density and scale of buildings, sparse people, and limited material expression. The three scenes are actual comparison prototypes, not the final art. V13/V14/V15 and Phase 1 acceptance are not passed. Real-device performance and final owner acceptance remain open.
