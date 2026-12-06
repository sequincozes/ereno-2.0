---
name: ERENO 2.0
description: Synthetic IEC 61850 GOOSE + SV dataset generator, laid out like a lab notebook.
colors:
  page: "#ffffff"
  surface: "#ffffff"
  subtle: "#f5f6f8"
  line: "#e5e7eb"
  line-strong: "#d2d6dc"
  ink: "#17191e"
  ink-2: "#3a3f4a"
  muted: "#5f6673"
  faint: "#8b919c"
  benign: "#35598f"
  benign-mid: "#b9c8de"
  benign-tint: "#edf1f7"
  attack: "#ad3638"
  attack-deep: "#8c2a2c"
  attack-mid: "#e6b3b4"
  attack-tint: "#fbeeee"
  warn: "#8f6400"
  warn-tint: "#fbf4e2"
  fault: "#c58a00"
  ok: "#2f7a4b"
  ok-tint: "#e8f3ec"
typography:
  page-title:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    letterSpacing: "-0.015em"
  section-title:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    letterSpacing: "-0.015em"
  card-title:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
  block-title:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
  body:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
  helper:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.6
  figures:
    fontFamily: "IBM Plex Mono, ui-monospace, Consolas, monospace"
    fontSize: "13px"
    fontWeight: 400
    fontFeature: "tnum"
rounded:
  bar: "3px"
  control: "6px"
  panel: "8px"
  card: "10px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "32px"
  xl: "40px"
---

# Design System: ERENO 2.0

## Overview

ERENO is a research instrument: a researcher writes a run specification and gets a reproducible dataset. The UI reads like a lab notebook kept in a good tool: a white working surface, hairline dividers, plain sentence-case type and almost no fills. Nothing on screen is decoration. The domain shows up only where it carries information: the station-bus topology, the rows each IED will hold, and the identifiers (gocbRef, APPID, MACs, seeds) set in mono.

The earlier "panel nameplates" theme (grey panel, black laminate plates, engraved condensed capitals) was dropped because its metaphor outweighed the content. Whatever is added later must not bring that back.

Two promises shape every screen:

1. **Show what will be generated before it is generated.** The run plan sits beside the editor and redraws on every edit.
2. **Explain every control in place.** Each section opens with what it controls in the dataset; each field carries a one-line helper and, when there is more to say, a "Learn more" with the long explanation. The text lives in `app/src/content/help.ts`, not in components.

## Colors

Colour means what the data is, never what the interface does.

### Interface (ink and neutrals)
- **Ink** `#17191e`: text, the primary action ("Generate dataset"), focus rings, the selected row's left bar, the station bus.
- **Ink 2** `#3a3f4a` labels; **Muted** `#5f6673` helpers and secondary text; **Faint** `#8b919c` section numbers, units, summaries.
- **Line** `#e5e7eb` hairlines and card borders; **Line strong** `#d2d6dc` input and chip borders.
- **Subtle** `#f5f6f8` hover, selected rows, table heads, the active index item.

### Data roles
- **Benign** `#35598f` (text) with **benign mid** `#b9c8de` for bars: legitimate rows.
- **Attack** `#ad3638` with **attack mid** `#e6b3b4` and **attack tint** `#fbeeee`: attack rows, attacked IEDs, and errors. An error is "something is wrong with what you will generate", so it shares the attack red.
- **Fault** `#c58a00`: a fault event and the running pulse.
- **OK** `#2f7a4b` / **warn** `#8f6400`: run states (done, cancelled) and warning callouts only.

### Named Rules
- **No accent colour.** Buttons, links in chrome and selection are ink. Blue and red appear only next to benign or attack data (and red for errors).
- **Tints, not blocks.** Data colours are used as a bar, a hairline or a light tint behind text, never as a large filled surface.

## Typography

IBM Plex Sans for everything readable, IBM Plex Mono with tabular figures for identifiers, seeds, counts and inputs that hold them. Sentence case everywhere; no tracked capitals.

### Hierarchy
- Page title 22/600 (Runs, a run's name); section title 20/600 with its two-digit number above in faint mono; card title 16/600 (an attack); block title 14/600.
- Body 14/400; labels 13/500 ink-2; helpers 12.5/400 muted, 1.6 line height, at most ~62 characters wide.
- Figures 13 mono `tnum`; table cells 12–12.5.

## Layout

- **Top bar** (56 px, sticky, hairline below): "ERENO 2.0", the two places (New run, Runs) and, on the right, the page's actions.
- **Editor** (`/new`), three columns from 1280 px: section index (13 rem, sticky, scroll-spy, issue dots, one-line summaries), the form (max 768 px), the run plan (23 rem, sticky, own scroll). From 1024 to 1279 px the index becomes a "go to section" select and the plan stays beside the form; below 1024 px the plan follows the form.
- **Sections**: IEDs → GOOSE stream → Benign traffic → Attacks → Output, separated by a hairline and 32–40 px of space.
- **Field rows**: label column (11.5 rem) and control column; the helper or the error sits under the control. Numbers are 128 px wide, short text 240 px, references 448 px.
- **Runs** (`/runs`) is a single table; a run page puts progress, downloads, files and log on the left and the planned content (same plan components, read-only) on the right.

## Elevation & Depth

Flat. Depth comes from hairlines and the subtle grey, not shadows. The only shadow is the presets popover (`0 8px 30px rgb(0 0 0 / 0.10)`). Focus is a 2 px ink outline, or a 3 px translucent ink halo on inputs.

## Shapes

Inputs and buttons 6 px; panels and tables 8 px; cards 10 px; target chips and run-state badges are pills; plan bars 3 px.

## Components

### Buttons
Primary (ink fill, white text) is the single forward action of a page: "Generate dataset" in the top bar and again at the end of the form, "New run" on Runs, the dataset download on a run page. Default buttons are white with a strong hairline; ghost buttons are text-only in the top bar; danger is red text that tints red on hover.

### Section and field block
A section is a number, a title, the section helper (with "How this works" for the long text) and its blocks. A block is a 14/600 title with a one-line helper, then field rows.

### Field row and helper
Label, control, then one of: the validation error in attack red, or the helper (short line, plus "Learn more" when a long text exists). Ranges are two number inputs joined by "to". On/off values are switches.

### IED table
One row per GOOSE stream: number, name, APPID, destination MAC, role (shared fault schedule) or goID. The selected row is subtle grey with an ink left bar; the selected IED is the one edited in the IED and GOOSE sections and highlighted in the plan.

### Attack card
White card with the attack name, its uc code and class label as small outlined tags, the summary and "What a detector should pick up". Target IEDs are pill chips (attack tint when picked). Template parameters render as field rows; nested groups get a 2 px hairline on the left.

### Run plan (signature)
Run name and seed line; three stats (IEDs, rows, attacks); the class-balance bar with percentages and class labels; the topology (station bus as an ink line, IEDs hanging from it, attacked IEDs outlined red with their uc codes, untargeted attacks as a dashed red tag; up to four side by side, more stacked on a vertical bus); one lane per IED in segment order; the segment table summing to the total; the issues list, each linking to its section.

### Issues
Live checks (no attack, an untargeted attack with several IEDs, no seed) and the last submit's backend errors are merged and counted once. They show as a red dot in the index and on the IED row or lane, as the field's error text, as a count in the top bar, and as the list in the plan. "Generate dataset" with open issues scrolls to the first one instead of submitting.

### Readout
A plan figure that just changed gets a warn-tint halo fading over 900 ms; never on first render; off under reduced motion.

## Do's and Don'ts

### Do
- Put new explanatory text in `content/help.ts` and keep it to the register there: what the value does, why it matters for a detector or for realism, the IEC 61850 link when there is a real one.
- Set every identifier, seed and count in mono.
- Reuse the plan components when a page needs to show what a run contains.

### Don't
- Don't add an accent colour or colour a button blue or red.
- Don't use uppercase tracked labels, metal or panel textures, or decorative icons.
- Don't hide helper text in tooltips; long text belongs in "Learn more".
- Don't draw facts the editor does not know (for example fault times, which the backend draws at generation).
