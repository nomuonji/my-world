# Evening street implementation review (initial V5)

The 60 catalog IDs are represented by geometry or graphic surfaces; this is coverage of prototype assets, **not** 60 finished objects. One integrated scene implements the first combined S-A/B/C study. Alternative visual strategies, real-device review, final aesthetics and owner acceptance are open.

Implementation deviations: the shop signs are positioned on the street-facing side of the header to prevent occlusion. The kitchen window is an open pass without transparent glazing; mirror and puddle use colored proxies, not physical reflections. Furniture uses primitive forms and articulated static figures, not production-quality characters. The game has a browser-triggered ball animation; crank rotation and score state are not implemented. Only one time-of-day activity arrangement is modeled; time controls change lighting, not resident schedules. Upper volumes are exterior-only; ground route is the supported navigation scope. The sign and printed wrappers are original vector drafts, not approved final art. Compare the actual screenshots against the specification before promoting any item to finished.

Local deterministic checks of actual navigation: 11 viewpoints reachable, 6152 half-metre cells. CI and public deployment verification are separate.

## V6 iteration
- V5 Blender CI failure: executable cairosvg missing despite installed Python module. Changed to system Python module, verified rasterization step succeeds on ubuntu-24.04.
- Added actual hollow vessel mesh profiles, glass partitions, distinct material properties, local task lighting, visual receiving lot continuity, serious rehearsal costume and microphone, working crank and score. These are design-directed improvements, pending actual screenshot and owner review.
- Previous V5 browser startup failure came from the pre-XML-fix revision. New browser diagnostics save the failure screen and error text rather than reporting only a timeout. No aesthetic pass inferred from automated tests.

- V5 post-rasterization failure: distro Blender 4.0.2 lacks OpenImageDenoiser. The .blend and .glb were generated successfully before render. The build now prefers the previously working Ubuntu runner and explicitly retries without denoising on this specific failure. New integrated district is tested before historical scenes and uploaded before legacy Blender builds.

## V5 actual image inspection → V7
[Successful V5 browser run](https://github.com/nomuonji/my-world/actions/runs/47670520532), artifact 15996467635. The desktop/mobile captures of 11 viewpoints were obtained. Desktop inspection identified a fully occluded lending-window viewpoint (camera in a wall), excessively empty shop rooms, empty street edges, and a rectangular platform-like overview. The food close-up and graphic sign are visible but still primitive. V7 moves the lending entrance and camera, reframes the study and shop views, adds purposeful shelves, actual repair stock, brick joints, facade awnings, neighbourhood context and a freight boat. Do not claim artistic or owner acceptance. The V7 render is not yet visually inspected.

## V8 finish pass
V6 Blender artifact 15997415873 contains editable blend, GLB and eight actual render PNGs. Inspection shows dark food/repair interiors despite emissive fixtures; add nine shared practical lights. Additional V8 work joins dispatch lots, street displays, repairs and seating, with a shared graphic for return/reuse. Legacy Blender scenes no longer rebuild on each evening change. V8 technical and visual acceptance are still separate; no owner scores inferred.

## V7 actual review → V9 visibility correction
V7 browser run 47671957738 passed, but screenshots (artifact 15996958974) show the lending opening blocked by a wall and the lower sign obscured by awnings. Fixed reversed north/south shell condition, moved restaurant and repair signs above and outward from awnings with supports, and added box-ray tests for the lending opening and nine sample points on the restaurant sign. All ten sampled rays passed in the local deterministic geometry check. Render and owner acceptance remain separate.

## V9 runtime performance correction
V9 Pages verification passed (47673171476). Browser run 47673171330 reached ready but the first screenshot timed out, with no captured frames. The viewer now uses a constant pool of at most three nearby task lights, retaining all nine authored fixtures in the Blender scene. It renders at a reduced cadence while idle, preserving interactive updates. The screenshot allowance is extended for the software-rendered CI, not used as a substitute for performance measurement. Actual-device performance remains unmeasured.

## V10 architectural finish
V8 actual browser run 47672820309 succeeded; the contact sheet still shows a generic blocky streetscape. Instead of adding unrelated props, V10 develops a reusable freight gantry, suspended practical lamps, real curved patched fabric panels, timber window depth and repair joints, and study rain chain. The older framework and living additions are simultaneously visible. Navigation and the ten sightline probes were checked in the generated geometry. Aesthetic acceptance is not inferred from these checks.

- Browser run 47674047795 captured all eleven V9 desktop views but failed the movement assertion with the previous game camera coordinates. The test now waits for the rendered viewpoint and mode, and holds a real keyboard/touch input until horizontal displacement is measured, rather than sampling an arbitrary 700 ms window. This retains the movement acceptance condition and adds a real sustained touch test.
