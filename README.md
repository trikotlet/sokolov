# sokolov

**Status:** Active
**Type:** Code

Portfolio site on Vite + React, deployed to GitHub Pages.

## Run In Docker

Build and start:

```bash
docker compose up --build
```

Then open [http://localhost:8080](http://localhost:8080).

Notes:

- The container builds the Vite app and serves `dist/` with `nginx`.
- SPA routes are handled via `try_files`, so direct opens like `/cv` and `/projects` work in Docker.

## Run In Docker Dev Mode

Start Vite with hot reload:

```bash
docker compose -f docker-compose.dev.yml up --build
```

Then open [http://localhost:5173](http://localhost:5173).

Notes:

- The source tree is mounted into the container, so local edits are reflected immediately.
- Dependencies are installed inside the container on startup with `npm ci`.

## GitHub Pages Quick Check

1. Open `Settings -> Pages`.
2. Ensure `Build and deployment -> Source` is set to `GitHub Actions`.
3. Open `Actions -> Deploy GitHub Pages` and run workflow for `main`.
4. Wait for a successful run (`conclusion: success`).
5. Open `https://trikotlet.github.io/sokolov/`.

## If Site Returns 404

1. Confirm repository visibility is `Public`.
2. Re-save `Settings -> Pages -> Source: GitHub Actions`.
3. Re-run `Deploy GitHub Pages` workflow manually.
4. Check `Settings -> Pages` for published URL.
5. Wait 1-2 minutes for CDN propagation, then re-check.

## Current Known Behavior

- `https://trikotlet.github.io/sokolov/` should return `200`.
- `/sokolov/projects/` serves route-specific HTML with social metadata.
- `showExperiencePage` in `src/data/features.json` controls the Experience page in both menus, the router and the generated HTML. While hidden, old `/cv/` links open the home page. The home page experience section stays visible.
- The generated `public/404.html` remains available for unknown paths and legacy links.
- `VITE_BASE_PATH` is normalized through the same shared helper for Vite, runtime routing, and the generated GitHub Pages redirect page.
- The `sokolovroman.ru` redirect is configured at REG.RU. Its destination must start with `https://`; verify the full redirect chain after changing it.

## Adding a project

1. In `src/data/portfolio.ts`, add a case to both language versions of `caseStudies`. Use the same unique `id` and `layout` in both. The ID becomes the anchor in `/projects#<id>`.
2. Add the corresponding home page entries to `projectCards` with `caseStudyId` matching the case ID. Set `techTags` explicitly. Use `caseDisplayOrder` only if a case needs priority.
3. For a STAR case, use `starBlock` and optionally `roleDetails` and `scopeDetails`. Omit `layout` for two equal columns, or choose `wide-left`, `wide-action` or `balanced`. Without STAR, the page renders `resultBlock` or the basic problem, solution and impact fields.
4. Place media in `public/` and use root-relative paths. The gallery starts with `teaserVideo` if present, followed by `artifactImages` in order. With neither, it uses `img`. Supply matching AVIF and WebP files for PNG and JPEG assets.
5. Check the home page link, deep link and gallery in both languages. Shared project page labels live in `src/data/projectLabels.ts`.

## Quality checks

```powershell
npm run check
npm run test:e2e
```

Browser tests use `VITE_BASE_PATH` for both the build and the test URL. To test the GitHub Pages configuration in PowerShell:

```powershell
$env:VITE_BASE_PATH = "/sokolov"
npm run test:e2e
Remove-Item Env:VITE_BASE_PATH
```

CI runs functional browser tests on Linux for both `/` and `/sokolov`. A separate macOS job compares the iPhone screenshots against the committed macOS baselines; deployment requires both jobs to pass. On Linux, run functional tests with `npm run test:e2e -- --grep-invert "mobile snapshot"`. Run screenshot comparisons on macOS with `npm run test:e2e -- --project=iphone-12 --grep "mobile snapshot"`.
