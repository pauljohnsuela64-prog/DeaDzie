# Testing

## Phase 0 automated

Run `npm ci` then `npm run verify`: Node syntax checks, HTTP preview tests, documentation presence checks and static build. No external game packages required. CI runs the same checks on Node 24. This does not validate future gameplay.

## Phase 0 manual acceptance

1. Confirm Node, npm and Git work.
2. Confirm clean install succeeds and all six tests pass.
3. Run `npm run dev`; visit http://127.0.0.1:5173 and confirm the DeaDzie Phase 0 screen, with no error in browser console.
4. Visit http://127.0.0.1:5173/health; confirm status ok and phase 0.
5. Resize the browser; confirm the page remains readable.
6. Review roadmap, design, architecture and progress; agree to scope.
7. Confirm `dist/` and `node_modules/` are ignored and no secrets are present before publishing.

Report errors and fix before moving on. Later phases add gameplay, multiplayer, security and browser tests.
