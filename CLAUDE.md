# RoverBook

A single-page web app for browsing raw photos from NASA's Mars rovers (Curiosity, Perseverance, Spirit, Opportunity), one sol (Mars day) at a time. Owner: RoyC1989. Claude is co-maintainer.

## Status: being modernized
- v1 (2021) is **broken**: its data source, the `api.nasa.gov/mars-photos` API, is gone.
- **`MODERNIZATION_PLAN.md` is the source of truth** for what's done, what's next, and the open decisions. Read it first in every session.
- Until step 1 lands, the code is still Create React App 4. Nothing in the old `package.json` installs on current Node, so don't try `npm install` on main before step 1.

## How to work in this repo
- One branch and one pull request per plan step (`modernize/step-N-<topic>`). Keep the app building at the end of each step.
- At the end of every step:
  1. Tick the step off in `MODERNIZATION_PLAN.md`.
  2. Update the **Commands** and **Architecture** sections below so they match reality.
  3. Write down any new decisions or discoveries here or in the plan, not only in chat. Future sessions start without the conversation.
- Netlify's Git integration was disabled by the owner on 2026-11-29: pushes and merges to `main` no longer deploy. The old Netlify site is not updated until hosting is decided (plan decision 1).
- Ask the owner before changing hosting, adding a paid service, or making the repo public.

## Principles (agreed with the owner)
- **KISS:** prefer platform features (`fetch`, CSS, `<dialog>`) over libraries. Every new dependency needs a reason.
- **SOLID:** components render; adapters fetch and map NASA data; hooks hold state logic. The UI depends on the `API` interface, and the concrete adapter is injected at the root. Rovers are defined as data (one config list), not as copied code.
- **Tests:**
  - Structure each test as Given / When / Then.
  - Test one concept per test. No long lists of unrelated asserts.
  - Use named test data builders, and no loops or conditionals in tests.
  - Query by role or text, not by class names.
  - Unit and component tests never hit the network.

## Data sources (see risk R1 in the plan)
- Perseverance: `https://mars.nasa.gov/rss/api/?feed=raw_images&category=mars2020&feedtype=json`
- Curiosity: `https://mars.nasa.gov/api/v1/raw_image_items/?condition_1=msl:mission`
- Both are unofficial: no key, CORS `*`, no published rate limit, cached by CloudFront for 60 to 120 s. They can change without notice, so keep NASA-specific code inside the adapters only.
- No API key or other secret is needed. If one is ever added, it must stay server-side, never in client code or the build.

## Environment
- Developed on a Raspberry Pi 4 (4 GB RAM, arm64). Avoid heavy or parallel builds. See the workspace `CLAUDE.md` one level up, if present.
- Target runtime: Node 24 LTS (Node 20 is end of life).

## Commands
_Still CRA (`npm start` / `npm run build`), and broken on current Node. Update this section when step 1 lands._

## Architecture
_Current (v1):_
- `src/App.tsx` holds the routes and four copies of the rover state.
- `src/classes/NetlifyNasaWrapper.ts` implements `src/interfaces/API.ts` and calls `src/netlify/functions/*`, which proxy the dead NASA API.
- `src/siteComponents/` contains the UI: NavBar, RoverTileSelector, RoverGallery → SolRenderer → PhotoRenderer, and Loader.
- `netlify.toml` configures the functions directory and the SPA redirect.

_Update this section as the plan steps land._
