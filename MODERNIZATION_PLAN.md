# RoverBook modernization plan

Drafted 2026-11-29. Last change to the code before this plan: 2021-03-14.
This file tracks progress: tick off a step when its pull request is merged.

## Outcome (2026-11-29)

- **Done:** all steps. v2 is live at https://royc1989.github.io/rover-book/
- **Deviations from the plan below:**
  - **Node 26 instead of 24:** the owner installed Node 26, the current LTS line.
  - **Steps 1–6 landed as one rewrite PR:** v1's data layer was dead and most of its UI was replaced, so keeping a working app between those steps would have meant porting code only to delete it. Step 7 (deploy and docs) is in the same PR because the deploy workflow and the README describe the new code.
  - **TypeScript 6.0 at first:** typescript-eslint didn't support TS 7 (it peers on `<6.1`). Resolved the same day by replacing ESLint with Oxlint and upgrading to TypeScript 7.
  - **Fonts and icons:** system font stacks instead of self-hosted Nunito, and inline SVG icons instead of Font Awesome (KISS: no font or icon dependencies).
  - **Curiosity thumbnails:** the feed has a single image size, so the grid lazy-loads the full JPEG. Perseverance uses its 320 px rendition.

## Follow-ups

- [x] Upgrade to TypeScript 7 (done 2026-11-29: ESLint swapped for Oxlint, which doesn't depend on TypeScript).
- [x] Tested on an iPhone by the owner (2026-11-29): looks good.
- [x] Previous/next skip sols without photos and say which sols were skipped (2026-11-29).
- [x] Perseverance "previous sol" jumped to the latest sol: the feed ignores a lone `lte` condition (fixed 2026-11-29, PR #15).
- [x] Empty sol: buttons to the nearest sols with photos (PR #16).
- [x] Photo viewer continues onto the next page (PR #17).
- [x] Earth date of each sol in the sol bar, from a Mars clock (PR #18).
- [x] Camera filter, kept in `?camera=` (PR #19).
- [x] Live mission status: sol and time on Mars now, when the latest photos arrived, distance driven (PR #20).
- [x] Curiosity pages showed about 25 photos because `per_page` counts thumbnail items; now 100 items per page, about 50 photos (2026-11-29). The feed's thumbnails are 160 px, too small for the grid, and NASA has no mid-size rendition, so tiles still load the full JPEG (lazily). Smaller tiles would need an image-resizing service: ask the owner first.
- [ ] Spirit and Opportunity galleries use a plain "<rover> rover" search, which probably includes artist's impressions and press images. Check the results and tighten the query or filter by keyword.
- [x] Spinner while stepping or loading (PR #23); swipe in the viewer (PR #25); share a photo via `?photo=<id>` (2026-11-29).
- [x] Cache visited sols and prefetch the neighbouring sols (2026-11-29).
- [x] Scroll hint (fade) on the camera chips on phones (2026-11-29).

## Current state

| Area        | Today                                                                                   | Status                                                                                                      |
| ----------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Data source | `api.nasa.gov/mars-photos` (Mars Rover Photos API)                                      | **Dead.** Returns 404 "No such app" (the Heroku backend is gone). The app shows no photos at all right now. |
| Build       | Create React App 4 (`react-scripts` 4.0.1)                                              | Deprecated, unmaintained. Will not run on current Node versions without hacks.                              |
| Styling     | `node-sass` 4 + Bulma 0.9                                                               | `node-sass` is deprecated and needs a native build. It won't install on current Node versions, or on ARM.   |
| Framework   | React 17, react-router 5, TypeScript 4.1                                                | Two major versions behind.                                                                                  |
| HTTP        | `axios` 0.21 in the Netlify functions                                                   | Has known security issues. Native `fetch` is enough now.                                                    |
| Icons       | Font Awesome 5                                                                          | Outdated.                                                                                                   |
| Tests       | 1 test, still the CRA default ("learn react link")                                      | Always fails. There is effectively no test coverage.                                                        |
| Dead code   | `useIntersectObserver` (left over after infinite scroll was removed), `reportWebVitals` | Remove.                                                                                                     |
| Docs        | README is the CRA boilerplate                                                           | Rewrite.                                                                                                    |

### Replacement data sources (checked on 2026-11-29)

- **Perseverance:** `https://mars.nasa.gov/rss/api/?feed=raw_images&category=mars2020&feedtype=json` returns 200 and has CORS `*`.
- **Curiosity:** `https://mars.nasa.gov/api/v1/raw_image_items/?condition_1=msl:mission` returns 200 and has CORS `*`.
- **Spirit and Opportunity:** I didn't find a live per-sol raw image API. The NASA Image Library (`images-api.nasa.gov`) has curated images only.
- Neither endpoint needs an API key, and both allow calls straight from the browser. That means the Netlify functions and `NASA_API_KEY` could be dropped entirely, and the site can be fully static.

## Risks

### R1: The NASA raw image feeds are unofficial

- **What:** both feeds are the internal back ends of NASA's own raw image web pages. They're undocumented, with no SLA and no terms of use. That's how v1 broke: its API disappeared without notice.
- **Rate limits:** none published, and no rate-limit headers (checked 2026-11-29). Responses are cached by CloudFront for 60 s (Perseverance) and 120 s (Curiosity). Calls come from each visitor's browser and IP address, so the load is spread across visitors instead of going through one shared key.
- **Mitigation:**
  1. Keep all knowledge of NASA's endpoints and formats inside one adapter per feed, behind the `API` interface. A format change then means fixing one file.
  2. Fetch only what's on screen: one sol at a time, with paging, never the full history.
  3. The UI handles a failing feed explicitly, with an error state and a retry button instead of a blank page.
  4. Contract tests run against saved fixture JSON, plus an optional scheduled CI job that checks the live feeds still match the fixtures. Then a feed change shows up as a failing check, not a silently broken site.

### R2: Hosting cost depends on repo visibility

- GitHub Pages is free for public repos only. This repo is private.
- Netlify and Cloudflare Pages have free plans that build from private repos.

## Decisions (made 2026-11-29)

1. **Hosting:** GitHub Pages. The repo was made public, and the old Netlify site is retired.
2. **Spirit and Opportunity:** curated galleries from the NASA Image Library.
3. **Styling:** Bulma dropped in favour of plain CSS.

## Principles

### KISS

- Use the simplest thing that works: the platform's `fetch`, CSS, and a native `<dialog>` before adding a library.
- Add no dependency without a clear reason. Every package is future maintenance, and that drift is what killed v1.
- Use no state-management library. React state and props are enough for an app this size.

### SOLID (adapted for a small React app)

- **S, single responsibility:** components render, adapters fetch and map NASA data, hooks hold state logic. There are no `fetch` calls inside components.
- **O, open/closed:** rovers are defined as data, in one list of rover configs. Adding a rover means adding an entry, not new routes or state copied by hand.
- **L, Liskov substitution:** every data source implements the same `API` interface, so the Curiosity, Perseverance and test fake adapters can be swapped for each other.
- **I, interface segregation:** components get the small props they actually use, not a whole manifest or API object.
- **D, dependency inversion:** the UI depends on the `API` interface. The concrete adapter is injected once at the app root, so tests can inject a fake.

### Tests

- **Given / When / Then:** every test is laid out in those three parts, either as comments or as the test name, for example `given a sol with no photos, when the gallery loads, then it shows the empty-state message`.
- **One concept per test:** a test checks one behaviour. Several asserts are fine only when together they describe that one concept. Don't write a list of unrelated checks.
- **Readable over clever:** use named test data builders (`aPhoto({ sol: 12 })`) instead of large inline objects, and no test logic such as loops or conditionals.
- **Test behaviour, not implementation:** query by role or text (Testing Library), not by class names or internal state.
- **Speed:** unit and component tests use fakes and fixtures, never the network. The live feed check (R1) is a separate scheduled job.

## Step plan

Each step is its own branch and pull request, and the app builds and runs at the end of every step.

- [x] **Step 0: Baseline**
  - Install Node **24 LTS**, supported until April 2028. Node 20 reached end of life in April 2026. Debian trixie's apt only ships Node 20, so install Node 24 from the NodeSource apt repo or the official arm64 build from nodejs.org.
  - Add `.nvmrc` (`24`) and `"engines": { "node": ">=24" }` to `package.json`.
  - Record the current behaviour with screenshots or notes.
- [x] **Step 1: Replace the build tooling (CRA → Vite)**
  - Remove `react-scripts` and add `vite` and `@vitejs/plugin-react` (current versions).
  - Move `public/index.html` to the project root and point it at `src/index.tsx`.
  - Replace `node-sass` with `sass` (Dart Sass, pure JS, works on the Pi).
  - Update `tsconfig.json` (target ES2022, `moduleResolution: bundler`) and delete `react-app-env.d.ts`.
  - Replace the scripts with `dev`, `build`, `preview`, `test`, `lint` and `typecheck`.
  - Why first: nothing else can be installed or tested until the build works on a current Node version. Vite is also much lighter than CRA's webpack setup on 4 GB of RAM.
- [x] **Step 2: Restore a working data source** (see R1)
  - Add one adapter per feed (`CuriosityRawImagesApi`, `PerseveranceRawImagesApi`), each implementing the `API` interface.
  - Map both response formats to the app's own `Photo` and `Sol` types, so NASA's formats don't leak past the adapters.
  - Build the sol list from the feeds instead of the old manifest endpoint.
  - Handle Spirit and Opportunity according to decision 2.
  - Delete `src/netlify/functions`, `axios` and `NASA_API_KEY`.
- [x] **Step 3: Upgrade dependencies**
  - React 17 → 19: change `ReactDOM.render` to `createRoot`.
  - react-router 5 → 7: change `Switch` to `Routes`, `useHistory` to `useNavigate`, and use the `element={...}` prop on routes.
  - TypeScript 5, Bulma 1.x (if kept), and current Font Awesome, or replace it with a handful of inline SVG icons (KISS).
  - Fix the type issues that `strict` mode turns up, such as `Number` → `number` and `Function` → typed callbacks.
- [x] **Step 4: Clean up the code** (apply the principles)
  - Define the rovers in one config list and generate the routes and state from it.
  - Fix the `Perserverance` typo.
  - Remove dead code (`useIntersectObserver`, `reportWebVitals`, the commented-out code).
  - Move data fetching into hooks (`useRoverSols`, `useSolPhotos`) that take the `API` as an argument.
  - Add explicit loading, empty and error states, with a retry button on error.
- [x] **Step 5: Tests and CI**
  - Set up Vitest with Testing Library and delete the broken CRA test.
  - Adapter tests against saved fixture JSON, one test per mapping rule.
  - Component tests for the gallery states: loading, empty, error, photos.
  - Add ESLint 9 (flat config) and Prettier. Later replaced by Oxlint, see the Follow-ups.
  - Add a GitHub Actions workflow that runs typecheck, lint, test and build on every pull request.
  - Add a scheduled weekly workflow that checks the live feeds still match the fixtures (R1).
- [x] **Step 6: Small UI face lift**
  - Keep the identity (Mars background, dark glass look, rover tiles); polish rather than redesign.
  - **Rover tiles:** show mission status (active or ended), the latest sol and the photo count, with a clear hover and focus state.
  - **Gallery:** a responsive CSS grid with even thumbnail sizes, and skeleton placeholders while images load instead of spinners.
  - **Sol navigation:** a sticky bar with previous and next buttons, a "jump to sol" input, and ←/→ keyboard shortcuts. Put the sol in the URL (`/curiosity/sol/4100`) so it can be linked to.
  - **Photo viewer:** a native `<dialog>` that closes on Esc and on a backdrop click, moves between photos with arrow keys, and shows the camera name, the date and a link to the full-resolution image.
  - **Accessibility:** meaningful `alt` text (rover, camera, sol), visible focus rings, sufficient contrast on the glass panels, and support for `prefers-reduced-motion`.
  - **iOS Safari (lessons from the unmerged v1 branch `fix/viewport-ios-bug`, 2021-03-17, deleted 2026-11-29):**
    - `100vh` is taller than the visible area on iOS. v1 patched this with `min-height: -webkit-fill-available`. Use `100dvh` (dynamic viewport units) instead.
    - The photo modal needed `position: fixed` to stay in view while scrolling on iOS. The native `<dialog>` handles this, but test it on an iPhone.
  - **Smaller things:** self-host the Nunito font instead of importing Google Fonts, compress the background and tile images (WebP), and update the favicon and manifest.
- [x] **Step 7: Deploy and document**
  - Set up hosting according to decision 1 and update or remove `netlify.toml`.
  - Keep an SPA fallback so deep links like `/curiosity/sol/4100` load the app. On Netlify: `from = "/*"`, `to = "/index.html"`, `status = 200`, `force = false` (`force = false` keeps real files such as assets served). The current `/*.html` rule misses deep links; the unmerged iOS branch had already fixed this. On GitHub Pages, use a `404.html` copy of `index.html`.
  - Rewrite the README: what RoverBook is, the data sources and their credits, how to run it, and how to deploy it.
  - Add Dependabot (grouped, monthly) so the dependencies don't drift for another five years.

## Notes for working on the Pi

- Vite dev and build runs fit comfortably in 4 GB of RAM. Avoid parallel builds.
- `sass` (Dart Sass) needs no compilation, unlike `node-sass`.
- Keep `node_modules` inside the repo folder (on the workspace card).
