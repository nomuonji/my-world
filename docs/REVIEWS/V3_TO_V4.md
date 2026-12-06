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
