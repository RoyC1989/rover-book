# RoverBook

A static single-page web app for browsing NASA's Mars rover photos, one sol (Mars day) at a time. Owner: RoyC1989. Claude is co-maintainer.

- **Live site:** https://royc1989.github.io/rover-book/ (GitHub Pages; the repo is public).
- **History:** v1 (2021, Create React App + Netlify functions) broke when the `api.nasa.gov/mars-photos` API disappeared. v2 is a rewrite (Nov 2026); see `MODERNIZATION_PLAN.md` for how and why.
- **Before starting work, read:** this file, then the "Follow-ups" section of `MODERNIZATION_PLAN.md`.

## How to work in this repo

- **Branches:** one branch and one pull request per change (`feature/…`, `fix/…`, `docs/…`). CI must be green before merging.
- **`main` is protected (since 2026-11-29), for admins too:**
  - Changes reach it only through a pull request.
  - The CI `check` job must pass, and the branch must be up to date with `main`.
  - All review conversations must be resolved.
  - Force pushes and deleting `main` are blocked.
  - No approving review is required, because the owner works alone.
  - Merged branches are deleted automatically.
- **Only the owner can merge.** The owner is the repo's only collaborator, and outsiders can't push or merge on a public personal repo.
  - Reviews from outsiders are allowed but never required, so they can't unlock a merge.
  - `.github/CODEOWNERS` requests the owner's review on every PR.
  - Actions on PRs from outside contributors only run after the owner approves them.
  - The default `GITHUB_TOKEN` is read-only and can't approve PRs.
  - Claude acts through the owner's `gh` login, so it can merge on the owner's behalf; the owner allows this for now. Don't add a "required approval" rule: GitHub never lets authors approve their own PRs, and every PR Claude opens is authored by the owner, so it would block all merges. If the owner later wants Claude to need approval, the way to do that is a separate bot account for Claude plus a CODEOWNERS review requirement.
- **Deploys:** merging to `main` deploys to GitHub Pages automatically (`deploy.yml`). Netlify's Git integration is disabled; the old Netlify site is no longer used.
- **Write things down:** record new decisions or discoveries here or in the plan, not only in chat. Future sessions start without the conversation. Keep **Commands** and **Architecture** below in sync with the code.
- **Ask the owner first** before changing hosting, adding a paid service, adding a back end, or adding secrets.

## Principles (agreed with the owner)

- **KISS:** prefer platform features (`fetch`, CSS, native `<dialog>`, inline SVG icons) over libraries. The only runtime dependencies are React, React DOM and React Router. Every new dependency needs a reason.
- **SOLID:**
  - Components render; adapters (`src/api/`) fetch and map NASA data; hooks (`src/hooks/`) hold async and paging state.
  - The UI depends on the `SolPhotoSource` and `CuratedPhotoSource` interfaces. The concrete adapters are wired up once, in `src/main.tsx`, via `createRovers(fetchJson)`.
  - Rovers are data: one list in `src/rovers.ts`. Adding a rover means adding an entry there.
- **Tests:**
  - Structure each test as Given / When / Then, with the test name written the same way and `// Given`, `// When`, `// Then` comments.
  - Test one concept per test. No long lists of unrelated asserts.
  - Use the builders in `src/test/builders.ts` (`aPhoto`, `aSolSource`, `anActiveRover`, …), and no loops or conditionals in tests.
  - Query by role or label (Testing Library), not by class names.
  - `npm test` never hits the network. Adapter tests use the saved real responses in `src/api/__fixtures__/`.

## Commands

Node 26 (see `.nvmrc`), TypeScript 7. Install with `npm ci`.

**Lint:** Oxlint replaced ESLint on 2026-11-29. typescript-eslint pinned TypeScript to `<6.1`, and Oxlint has no TypeScript dependency. It's also a single fast native binary, which suits the Pi. Rules: correctness and suspicious categories plus the react, jsx-a11y and vitest plugins. Disable a rule inline only with a comment saying why.

| Command                                   | Purpose                                                                   |
| ----------------------------------------- | ------------------------------------------------------------------------- |
| `npm run dev`                             | Dev server: http://localhost:5173/rover-book/                             |
| `npm test`                                | Unit and component tests (Vitest + jsdom). About 20 s on the Pi.          |
| `npm run test:contract`                   | Live NASA feed checks (network)                                           |
| `npm run typecheck`                       | `tsc -b`                                                                  |
| `npm run lint`                            | Oxlint (`.oxlintrc.json`; warnings fail the run)                          |
| `npm run format` / `npm run format:check` | Prettier                                                                  |
| `npm run build`                           | Builds `dist/`, plus a `404.html` copy so deep links work on GitHub Pages |

CI (`.github/workflows/ci.yml`) runs typecheck, lint, format check, tests and build on every pull request.

## Architecture

```
src/
  main.tsx            entry: wires the real fetchJson into createRovers()
  App.tsx             BrowserRouter (basename = Vite base "/rover-book/") + AppRoutes
  rovers.ts           rover config list (active rovers have a raw feed, retired ones the Image Library)
  marsClock.ts        sol ↔ Earth time from each rover's `solZero` (sol on Mars now, local time, noon of a sol)
  api/
    types.ts          Photo, PhotoPage, SolPhotoSource, CuratedPhotoSource, TraverseSource, FetchJson
    http.ts           fetchJson + FeedError
    mapping.ts        shared mapping helpers + format guard (arrayField)
    curiosity.ts      raw_image_items feed (drops thumbnail items)
    perseverance.ts   rss/api raw_images feed
    imageLibrary.ts   images-api.nasa.gov search (pages are 1-based there, 0-based in the app)
    traverse.ts       distance driven, from NASA's rover location map (MMGIS waypoints)
    cachedSolSource.ts  decorator: remembers sol pages and nearest-sol lookups for 10 min
    __fixtures__/     trimmed real responses for the adapter tests
  hooks/
    useAsync.ts       load once per mount with abort and retry. Reload by remounting with a new `key`.
    usePagedPhotos.ts appends pages; "Load more". Reset by remounting with a new `key`.
    useNow.ts         current time, refreshed every 30 s (for the Mars clock)
  components/         Layout, RoverTiles, RoverPage (active and retired galleries), SolNavigator,
                      CameraFilter, LiveFacts (mission status), PhotoFeed → PhotoGrid + PhotoViewer (<dialog>), StatusMessage,
                      ErrorBoundary (crash fallback around each page), NotFound, Icons
  test/               builders, renderApp (MemoryRouter), setup
contract/             live feed contract tests (weekly CI job: nasa-feeds.yml)
```

**Routes:**

- `/`: rover tiles.
- `/:roverId`: an active rover redirects to its latest sol; a retired rover shows its gallery.
- `/:roverId/sol/:sol`: an out-of-range sol redirects to the latest. `?camera=<id>` filters by camera group; an unknown id means all cameras. `?photo=<id>` opens that photo in the viewer (also on a retired rover's gallery).
- Anything else: not found.

**Previous/next sol:** the buttons and arrow keys jump to the nearest sol that has photos, using `SolPhotoSource.adjacentSolWithPhotos` (one `per_page=1` query sorted by sol, starting at sol ± 1). When sols are jumped over, the target page shows a "Skipped sols …" note; the range travels in the router's location `state`. If the lookup fails, navigation falls back to sol ± 1. Jump-to-sol goes to the exact sol, so it can still land on an empty one.

**Caching and prefetch:** `createRovers` wraps each active rover's source in `cachedSolSource` (failed requests aren't kept; `latest()` isn't cached). 1.5 s after a sol opens, the gallery looks up the previous and next sol with photos and fetches their first page (JSON only, not images), so the arrows are usually instant. That's up to four small extra requests per sol viewed.

**Mission status (`LiveFacts`, on the tiles and each active rover page):**

- **On Mars now:** sol and local mean solar time, computed by `marsClock.ts` and refreshed every 30 s.
- **Latest photos:** the newest sol, and how long ago its newest photo reached Earth (`date_received`). This comes from `SolPhotoSource.latest()`, which the page already loads.
- **Driven:** from the rover location map (see Data sources).

**Earth date of a sol:** the sol bar shows the Earth date of local noon on that sol, computed by `marsClock.ts` (no request). Each active rover's `solZero` (when sol 0 began) was calibrated from the feeds' `date_taken_mars` stamps; a photo can still be dated the Earth day before or after.

**Photo viewer and URL:** the open photo is `?photo=<id>`, so the address bar always holds a shareable link and the viewer's Share button (share sheet, or copy) uses it. Opening a photo from the grid pushes a history entry, so the phone's back button closes the viewer; moving between photos replaces it. A link to a photo on a later page loads pages until it's found. Swiping left or right (one finger, ≥ 50 px, mostly sideways) moves between photos.

**Crashes:** `Layout` wraps each page in `ErrorBoundary`. A rendering bug shows "Something went wrong" with Try again (reload) and Back to the rovers, while the header stays. Going to another path clears it (`resetKey`, not `key`, so sol navigation doesn't remount the gallery). Failed NASA requests are handled by the galleries, not by the boundary.

**Keyboard:** the ← and → keys step through sols. While the photo viewer is open, they move between photos instead: the viewer listens in the capture phase and calls `preventDefault`, and the sol navigation ignores events whose default was prevented.

**Link previews:** `index.html` has Open Graph tags and `public/og-image.jpg` (1200×630, made once with `sharp` in `scratch/`). Crawlers don't run JavaScript, so every page shares the same card, and the absolute site URL is hard-coded there. Limitation: GitHub Pages serves deep links (`/rover-book/<rover>/sol/…`) from `404.html` with HTTP status 404, and some crawlers (Facebook/WhatsApp) skip previews for non-200 pages. Only the home URL is sure to get a preview.

## Look (agreed with the owner, 2026-12-02)

RoverBook is the "Space room" of the owner's homepage (https://royc1989.github.io/): its own place, but visibly part of the same site.

- **Shared with the homepage:** the night-sky background colour, its CSS starfield (with its warm glow at the top right), bold sans headings, uppercase section labels with a hairline, and a link home in the header (the owner's silhouette avatar, `src/assets/roy.svg`, a copy of the homepage's favicon).
- **RoverBook's own:** the orange Mars accent (the homepage's is gold), monospace for numbers (sols, dates, distances), and the drawn Mars.
- **Mars is drawn in CSS** (`body::before` in `styles.css`), not a photo: it stays sharp at every screen size. The disc is opaque, so its dark rust night side hides the stars behind it. Composed like the link preview card (`og-image.jpg`): a big planet low on the page, lit from above and to the right, so only a thin crescent along its top edge is bright.
- **Logo:** a small copy of the drawn Mars: a crescent lit from above and to the right, like the backdrop, fading into the night side, on the night-sky colour. No outlines (the owner didn't like a thick-line icon).
- **Rover tiles:** all four photos are JPL renders in one style (Perseverance PIA23764, Curiosity PIA14175, plus the earlier Opportunity and Spirit renders), cropped to 800×600 WebP. Each fades into its card (`mask-image`), with a light grade that lifts on hover.

## Data sources (risk R1 in the plan)

- **Perseverance:** `https://mars.nasa.gov/rss/api/?feed=raw_images&category=mars2020&feedtype=json`, filtered by sol with `condition_2=<sol>:sol:gte&condition_3=<sol>:sol:lte`.
- **Curiosity:** `https://mars.nasa.gov/api/v1/raw_image_items/?condition_1=msl:mission`, with the same sol conditions. There's one image size per item; items with `is_thumbnail` are dropped. The `extended=sample_type::full` filter returns nothing on this feed, so don't use it.
- **Feed quirk: always send both sol bounds** (`condition_2=<a>:sol:gte&condition_3=<b>:sol:lte`). The Perseverance feed silently ignores a lone `lte` condition, and `gt`/`lt` entirely, and then returns the newest photos. That made "previous sol" jump to the latest sol (fixed 2026-11-29; there's a contract test for it).
- **Camera filter:** both raw feeds take `search=|CODE_A|CODE_B` with exact instrument codes and return photos from any of them (substrings like `MCZ` match nothing). The codes per camera group live in each adapter (`PERSEVERANCE_CAMERAS`, `CURIOSITY_CAMERAS`), sampled from the feeds on 2026-11-29. The UI only sees `{ id, label }` and keeps the choice in `?camera=<id>`, which survives sol navigation. Previous/next then skip sols without photos from that camera.
- **Distance driven:** `https://mars.nasa.gov/mmgis-maps/{MSL,M20}/Layers/json/{MSL,M20}_waypoints_current.json`, NASA's "Where is the rover?" map. A small GeoJSON file with CORS `*`; also unofficial. Use `dist_total_m`: Curiosity's `dist_km` disagrees with it.
- **Spirit and Opportunity:** `https://images-api.nasa.gov/search?q=<rover> rover&media_type=image`. The adapter drops titles that aren't photos from Mars (red-cyan 3-D versions, Earth test rovers, launch and press photos, comparison graphics), and Spirit's entry in `rovers.ts` also drops Opportunity images that mention Spirit. About 30–40 of each 48 results remain. The `keywords=` filter was tried and is too strict (15 Spirit results).
- **Caveats:** the two raw feeds are unofficial. They need no key, send CORS `*`, have no published rate limit, and are cached by CloudFront for 60 to 120 s. Keep all NASA-specific knowledge inside the adapters.
- **If the weekly contract job fails:** re-fetch a sample response, update the adapter and the fixture in `src/api/__fixtures__/`, and keep the tests green.
- **Secrets:** no API key or other secret is used. If one is ever needed, it must stay server-side, never in client code or the build.

## Environment

- Developed on a Raspberry Pi 4 (4 GB RAM, arm64). Avoid parallel heavy builds. See the workspace `CLAUDE.md` one level up, if present.
- `node_modules` is about 175 MB. Vite builds in about 1 s and the full test run takes about 20 s on the Pi.
- There are no image tools on the Pi. The rover WebP photos, `og-image.jpg` and the PNG icons were made once with `sharp` from a throwaway folder in `scratch/`, which is not a project dependency.
- **Icons:** `logo.svg` is the source. `apple-touch-icon.png` (180 px) has square corners because iOS rounds them itself. The manifest's PNGs (192 and 512 px) let Android offer to install the app; `icon-maskable-512.png` keeps the planet inside the middle 80 % so launchers can crop it to any shape. Re-render them if the logo changes (the 2026-12-02 script: square variant = the logo with its round background as a full square, used for the Apple and maskable icons; `favicon.ico` holds 16/24/32/48 px PNGs).
