---
version: 2
slug: "app-src-app-tsx"
primary_target: "app/src/App.tsx"
related_targets: ["app/src/pages/Editor/EditorPage.tsx", "app/src/pages/Runs/RunDetailPage.tsx", "app/src/content/help.ts"]
---

# ERENO UI — run editor and runs

Scope: the whole `app/` UI: the run editor (`/new`, sections IEDs, GOOSE stream, Benign traffic, Attacks, Output, plus the run plan), the Runs list, a run page and the login. Mode: Operate.

Audience and job: IEC 61850 researchers, mainly external groups who download ERENO and must generate a dataset without help; secondarily screenshots for papers and talks. They configure IEDs, GOOSE streams, benign traffic and attack segments, check the plan, generate a reproducible CSV/ARFF dataset and follow the run.

Constraints: English UI copy; presentation only, so `run/runDraft.ts`, the draft context, validation paths and the API spec stay as they are; standard web controls; desktop first (below 1024 px it must not break).

## Direction contract

THESIS: A research instrument that reads like a lab notebook: a white working surface where the run specification is written top to bottom and what it will produce is always visible beside it. It refuses themed decoration (the previous panel-nameplate look), accent colours and wizards that force an order.

OWN-WORLD: White ground, hairline dividers, almost no fills; IBM Plex Sans in sentence case, IBM Plex Mono with tabular figures for identifiers and counts. Ink for every interface action and selection; colour only for data: benign blue, attack red (also errors), amber for a fault event. 6–10 px radii, no shadows except the presets popover.

STORY: The researcher scrolls one page in the order the dataset is built, reads in place what each value changes, sees the topology, lanes and class balance redraw on each edit, fixes the issues the plan lists, and generates. The run page shows the same plan beside the progress, downloads, files and log.

FIRST VIEWPORT: 56 px top bar (ERENO 2.0, New run, Runs; Import, Export spec, issue count, Generate dataset in ink). Left index (13 rem): five numbered sections with summaries and issue dots. Centre: "01 IEDs" with its helper, the IED table (APPID, destination MAC, role or goID) and the selected IED's identity fields with helpers. Right plan (23 rem): run name and seed line, three stats, class balance, station-bus topology, rows per IED, segment table, issues.

FORM: Lab notebook (direction A of the three mockups, with B's white cards for attacks). Chosen with the user through a grilling session on 2026-12-06.

FINISH: Helpers are written from the core's code (`content/help.ts`), with parameters the generator ignores marked as such; DESIGN.md and design.json describe the shipped system.
