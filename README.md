# RoverBook

Browse the latest raw photos from NASA's Mars rovers, one sol (Mars day) at a time.

**Live site:** https://royc1989.github.io/rover-book/

- **Live mission status:** the sol and local time on Mars right now, when the latest photos arrived, and how far each rover has driven.
- **Perseverance and Curiosity:** raw images straight from the rovers. Step through the sols, jump to any sol, filter by camera, or open a photo for the full-size view.
- **Spirit and Opportunity:** their missions have ended, so they show highlights from the NASA Image and Video Library.

## Running it locally

Needs Node 26 (see `.nvmrc`).

```sh
npm ci
npm run dev        # http://localhost:5173/rover-book/
```

| Command                                                       | What it does                                                                            |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `npm run dev`                                                 | Development server with hot reload                                                      |
| `npm test`                                                    | Unit and component tests (Vitest + Testing Library, no network)                         |
| `npm run test:contract`                                       | Checks the live NASA feeds still match what the adapters expect                         |
| `npm run typecheck` / `npm run lint` / `npm run format:check` | Static checks                                                                           |
| `npm run build`                                               | Production build in `dist/` (includes a `404.html` copy for deep links on GitHub Pages) |
| `npm run preview`                                             | Serves the production build locally                                                     |

## How it works

- A static React site, with no back end and no API key.
- The browser calls NASA's feeds directly. They're served with CORS `*` and cached by CloudFront.

| Rover               | Source                                                          |
| ------------------- | --------------------------------------------------------------- |
| Perseverance        | `mars.nasa.gov/rss/api/?feed=raw_images&category=mars2020`      |
| Curiosity           | `mars.nasa.gov/api/v1/raw_image_items/?condition_1=msl:mission` |
| Spirit, Opportunity | `images-api.nasa.gov/search` (NASA Image and Video Library)     |
| Distance driven     | `mars.nasa.gov/mmgis-maps/…_waypoints_current.json`             |

The two raw image feeds are **unofficial**: they're the back ends of NASA's own raw image pages and can change without notice. Each feed has one adapter in `src/api/` that maps its response to the app's own `Photo` type. A weekly GitHub Actions job (`nasa-feeds.yml`) runs the contract tests against the live feeds, so a format change shows up as a failing check.

## Deployment

Every push to `main` runs the tests, builds the site and deploys it to GitHub Pages (`.github/workflows/deploy.yml`). Pull requests run the CI checks (`ci.yml`).

## Credits

Images courtesy of NASA/JPL-Caltech and the instrument teams credited with each photo. RoverBook isn't affiliated with or endorsed by NASA. Made by [Roy C.](https://royc1989.github.io/)
