# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **The ERENO research group**: researchers who already know IEC 61850 (GOOSE, SV, GoCB, stNum/sqNum) and generate labelled datasets to train and evaluate intrusion-detection models for substations. They come back often, tweak a few parameters and generate again.
- **External researchers**: other groups who download the open-source ERENO 2.0 and must be able to generate a dataset without anyone from the group explaining the tool. They know the domain, not this codebase.

## Product Purpose

ERENO generates synthetic IEC 61850 datasets (GOOSE + SV) with labelled cyberattacks (uc01–uc11) for intrusion-detection research. The web UI (`app/`) turns a run specification into a reproducible dataset: configure the IEDs (publishers), their GOOSE flow, the benign traffic, the attack segments and their target IEDs, then generate and download CSV or ARFF. Success means a researcher produces the dataset they meant to produce, can see what it will contain before generating it, and can reproduce it later from the same seed.

## Positioning

A dataset generator built around reproducibility: same spec and seed give a byte-identical dataset on any machine (Windows, Linux, Docker). Attacks come from the core's own templates, and multi-IED runs keep each IED a separate GOOSE stream with its own identity, merged by GOOSE timestamp with an `iedId` column.

## Operating Context

- Runs locally (`./dev.ps1`, local mode without login) or through Docker Compose (nginx in front of the Java API).
- Flow: one editor page (`/new`) with five sections (IEDs, GOOSE stream, Benign traffic, Attacks, Output) beside a live run plan; Generate leads to a run page that follows the child-JVM steps and offers the output files. The Runs list keeps every run.
- Drafts are kept in localStorage; the exact run spec can be exported and imported as JSON (also a past run's `spec.json`); presets live in Firebase when sign-in is on.
- Outputs feed Weka / ML pipelines and papers, so technical identifiers (gocbRef, datSet, goID, MACs, APPID, seeds) must be exact and easy to read and copy.

## Capabilities and Constraints

- Up to 16 IEDs per run; each attack targets one or more IEDs; per-field validation comes from the API (`RunSpecValidator`) and is shown inline.
- Run logic lives in `app/src/run/runDraft.ts` (pure, tested) and `context/runDraftContext.tsx`; a redesign changes presentation, not the spec it sends.
- Stack: React + Vite + TypeScript + Tailwind, lucide-react icons.
- A shared substation fault schedule with per-IED reaction roles exists (opt-in); the independent schedule stays the default for byte-identical journal datasets.
- Every section and field explains itself; the text lives in `app/src/content/help.ts` so the group can edit it without touching components.
- Not decided: training/evaluation in the UI; protocol-fidelity profile; cross-IED attacks.

## Brand Commitments

- The UI copy stays in English (international audience, papers).
- Product name: ERENO (ERENO 2.0). No logo or institutional identity is binding.

## Evidence on Hand

- Real attack catalog served by `/api/catalog` (14 templates) and real runs under `api/runs/`.
- No testimonials, users counts or benchmarks exist; do not invent them.

## Product Principles

1. Show what will be generated before it is generated.
2. Exactness over decoration: identifiers, seeds and labels are read and copied, so they must be legible and unambiguous.
3. Self-explanatory for a domain expert who has never seen the tool: every control says what it changes in the dataset, in place.
4. Reproducibility is visible: seed, commit and spec are always one glance away.
