# Design system

Warm paper, plum ink, and a crowd of friendly animals holding the games. The printed page is the product, so it is always shown as a real sheet.

Tokens and components live in `styles.css`. Printable sheets live in `assets/sheet.css`.

## Tokens

| Group | Names |
| --- | --- |
| Surfaces | `--ground` page, `--surface` cards, `--surface-raised` fields, `--sunk` bands |
| Text | `--ink`, `--muted` |
| Action | `--purple`, `--purple-strong`, `--on-purple`, `--orange` for small accents |
| Tints | `--butter`, `--mint`, `--sky`, `--rose`, `--lilac`, one per game family |
| Feedback | `--good`, `--bad` and their `-soft` backgrounds |
| Shape | `--r-s` 8, `--r-m` 14, `--r-l` 26; buttons are pills |
| Space | `--s1` 4 to `--s8` 72 |
| Depth | `--shadow` for cards, `--shadow-paper` for sheets |

Dark mode redefines the same names under `[data-theme=dark]`. `assets/theme.js` runs before first paint, follows the system by default and stores an explicit choice.

## Type

Party (Rubik Bold, 700) for headings, system fonts for everything else. Scripts the font does not cover fall back to the system and get taller line height and no negative tracking. Long words wrap; they never widen the page.

## Components

Buttons (`.button`, `.quiet`, `.small-button`), game, template, guide and pack cards, `.panel`, `.chips`, `.field`, `.status`, `.empty-state`, `.toast`, breadcrumbs, search with suggestions, the workspace (`.editor`, `.stage`) and the play boards. Touch targets are 44px for controls and at least 24px inside puzzle grids. Every control has hover, focus, pressed and disabled states.

## Sheets

A sheet is a container, and all its sizes use `cqw` (1% of the paper width), so the preview is a scaled copy of the paper. Looks: classic, illustrated, minimal, vintage, cute, seasonal, coloring. Modifiers: A4 or US Letter, save ink, character on or off, answers on or off. Text on tinted areas uses `--pop-ink`, a darkened accent, for contrast.

## Motion

Motion answers an action: a new sheet settles in, a friend celebrates, a heart pops. 150 to 420 ms, `--ease`, transform and opacity only. Nothing loops. `prefers-reduced-motion` removes all of it.

## Breakpoints

1099 header becomes a menu, 960 workspace stacks, 859 workspace switches between Edit and Preview, 600 phone layout. Tested from 320 to 1920.
