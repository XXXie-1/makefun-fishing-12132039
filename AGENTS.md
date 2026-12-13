# Build brief: make.fun fishing game entry

You are building an entry for make.fun competition `best-fishing-game-20261213-1200`
(prize pool $100, free entry, judged by an AI comparing screenshots + source outline).

## Order of work (do not skip step 1)
1. FIRST, in this repository (empty, git-initialised, no commits yet), run:
   `node /home/ubuntu/work/makefun/best-fishing-game-20261213-1200-kit/cli/makefun.mjs init --competition best-fishing-game-20261213-1200 --wallet 2wWKb8CyU1qsXofYjdixbAatUgvuAivfCvVPivi7SwsE`
   It prints an anchor line (`makefun anchor <sha> round <n>`). Keep that tool result.
2. Copy the kit starter into this repo except its LICENSE:
   `cp -r /home/ubuntu/work/makefun/best-fishing-game-20261213-1200-kit/starter/. .` then remove any starter LICENSE.
   Keep `vendor/makefun-game.ts`, `main.ts`, `serve.ts`, `shots.json`; replace `game/` with your own game.
3. Build an original fishing game under `game/`: static files, `game/index.html`, desktop Chrome,
   keyboard + mouse, NO network requests, no build step. Required visible elements:
   water, a fishing line, a fish on the end of it, a catch counter, and a log or shop showing the day's worth.
   Depth: spots/times that matter, gear that changes the cast, a bite that must be read (not mashed).
4. Split source into small files with one job each and clear names (judged on structure).
5. Take 3-4 real screenshots of the running game into `screenshots/` (PNG/JPEG, long side <=1280,
   short side >=480, each <=256 KiB). Use the kit's `shots.json` approach or headless Chromium
   (`/home/ubuntu/.cache/ms-playwright/chromium-1255/chrome-linux-arm64/chrome --headless --screenshot`).
   Serve with `node serve.ts` (port 8080) while capturing.
6. Hand in locally: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`; confirm `out/dossier.json` exists.
7. `git add -A && git commit -m "fishing game entry"`.

## Hard rules
- `game/` must not reference anything outside itself; no http(s) URLs, no fetch, no CDN.
- Screenshots must be real renders of your own game.
- Keep `main.ts` and `vendor/makefun-game.ts` as shipped (they build the dossier).
- Work only inside this repository.
