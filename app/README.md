# ERENO UI

The web interface of ERENO 2.0: a one-page editor that describes a substation dataset, sends it to the [ERENO API](../api/) to be generated, and lists the runs so their files can be downloaded.

React 19, TypeScript, Vite, Tailwind 4 and react-router. Firebase is optional and only provides Google login and a personal preset library.

## Run

The usual way is `./dev.ps1` or `./dev.sh` at the repository root. They start the backend and this UI together; see the [root README](../README.md). To run the UI alone against a backend that is already up:

```bash
npm install
npm run dev        # http://localhost:5173
```

Configuration goes in `app/.env` (copy [`.env.example`](.env.example)). Every variable is optional:
- `VITE_API_URL`: backend address (default `http://localhost:8080`).
- `VITE_API_TOKEN`: only when the backend runs with `ERENO_API_TOKEN`.
- `VITE_AUTH_ENABLED` and the `VITE_*` Firebase settings. Without them the UI runs in local mode: no login, and drafts are only kept in the browser.

## Scripts

```bash
npm test           # vitest: run-spec builder, run plan and issue checks
npm run lint       # eslint
npm run build      # type check + production build into dist/
npm run preview    # serve the production build
```

## What the editor does

`/new` is one page with five sections, an index that follows the scroll and the run plan beside them. Old wizard paths (`/ied`, `/goose`, `/benign`, `/attacks`, `/generate`) open the matching section.

| Section | What it sets |
|---|---|
| 01 IEDs | A table of IEDs (up to 16); the selected one's name, gocbRef, datSet, timing and initial counters. New IEDs get a unique identity |
| 02 GOOSE stream | Per IED: goID, APPID, source and destination MACs, EtherType, TPID and flags |
| 03 Benign traffic | Message count, fault probability, fault schedule (independent or shared by the substation), electrical sources and SV strategy. With a shared schedule: substation timings and each IED's role |
| 04 Attacks | Attacks from the backend templates, their parameters and target IEDs |
| 05 Output | Name, seed, format and how the dataset is cut into segments |

The run plan shows the station-bus topology (attacked IEDs and untargeted attacks), the rows per IED, the benign/attack balance, the segment table and the open issues. The top bar imports and exports the exact run spec as JSON (a past run's `spec.json` works too), opens presets when sign-in is on, and generates. `/runs` and `/runs/:id` hold the queue and history, live log, planned content, file downloads, re-run and "edit as new".

Every section and field has a helper (a short line and, where useful, "Learn more"). The text lives in [`src/content/help.ts`](src/content/help.ts), written from the core's code; edit it there, not in the components.

The forms come from `GET /api/catalog`, which reads the core's own templates and defaults (attack templates, electrical-source folders, IED roles), so the UI follows the backend without hardcoded attack lists. Simple checks run live in the editor (`src/run/issues.ts`); the backend validates the run on submit and returns errors per field, shown on the field and in the plan.

## Code map

- `src/run/runDraft.ts`: pure logic. It builds a draft from the catalog, adds and removes IEDs, builds the `POST /api/runs` body, rebuilds a draft from a past run and maps backend errors to sections. Tests in `runDraft.test.ts`.
- `src/run/runSheet.ts`: the planned segments per IED and the class balance. `src/run/issues.ts`: live checks merged with backend errors. Both tested.
- `src/context/runDraftContext.tsx`: the draft, the catalog, the validation errors and the merged issues, kept in `localStorage` per browser.
- `src/content/help.ts`: every helper text.
- `src/context/authContext.tsx` and `src/services/presetService.ts`: optional Firebase login and presets.
- `src/services/api.ts`: the HTTP client for the ERENO API.
- `src/pages/Editor/`: the editor page, its sections, the plan column and the presets menu; `Runs/` and `Login/`.
- `src/components/`: field rows and helpers (`common/Fields.tsx`), the run plan drawings (`common/RunPlan.tsx`), the top bar and section list (`layout/`).
- `src/types/run.ts`: types shared with the API.

The visual language (lab notebook) is described in [`DESIGN.md`](../DESIGN.md), and the product context in [`PRODUCT.md`](../PRODUCT.md).
