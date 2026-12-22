# BUILD 1/3 — FOUNDATION STATUS

## Implemented in this handoff

- Vite 8.4.5 static-site scaffold configured with relative asset URLs and `docs/` output for GitHub Pages branch deployment.
- Dependency baseline: Three.js 0.187.0, Cannon-es 0.20.0; Node.js 20.19+ or 22.12+.
- Three.js scene composition and Cannon-es physics world.
- Procedural single-storey house blockout: living room, two bedrooms, kitchen, and bathroom.
- Separate exterior warehouse blockout and short connecting path.
- Night scene: star points, moon, ambient/moon lighting, warm room lights, fog, and a 20 m playable boundary.
- First-person mouse look, WASD movement, jump input, static collision, and boundary collision.
- Independent in-game clock: 24/01/2027 23:00:00; 2.5 game seconds per real second.
- Center-screen raycaster, interaction registration, Vietnamese prompt, and sample responses.
- Asset folders for GLB models, PBR textures, local videos, audio, and images.
- Uploaded birthday audio copied to `public/assets/audio/happy-birthday-to-you.m4a`.
- Three automated clock tests.

## Validation performed

- `node --check` passed for all JavaScript source and test files.
- `node --test` passed: 3/3 tests.
- Clock manually validated at start, after 60 real seconds, and across midnight.
- `npm install` / `vite build` could not be completed in this environment because the npm registry DNS lookup failed (`EAI_AGAIN`). The project therefore has not yet had a browser/WebGL runtime test or a production bundle test in this session.

## Intentionally deferred

- Production GLB environment and character assets, PBR image maps, and professional character animation. Current geometry is a navigable blockout.
- Full third-person camera mode.
- Door state/hinge interaction, NPCs, narrative scheduler, inventory, smartphone apps, and full TV media playback.
- Browser-specific visual/physics QA after dependencies can be installed.
