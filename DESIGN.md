---
name: Transmission Corridor
description: Portfolio of Ghayrie Habsy Alghifary. Deep navy, one electric blue, and a page that behaves like a live power line.
colors:
  primary: "#2563EB"
  on-primary: "#FFFFFF"
  accent: "#5AA9FF"
  background: "#070C17"
  surface: "#0D1525"
  line: "#2C3B55"
  text: "#EFF4FC"
  text-muted: "#A9B7CD"
typography:
  display:
    fontFamily: Archivo
    fontSize: 152px
    fontWeight: 800
    lineHeight: 0.87
    letterSpacing: -0.035em
  heading:
    fontFamily: Archivo
    fontSize: 76px
    fontWeight: 800
    lineHeight: 1
    letterSpacing: -0.035em
  title:
    fontFamily: Archivo
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: Archivo
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.6
  data:
    fontFamily: IBM Plex Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.6
rounded:
  sm: 10px
  md: 14px
  full: 999px
spacing:
  sm: 12px
  md: 28px
  lg: 48px
  section: 120px
components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    padding: 12px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
  caption:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text-muted}"
  current-section:
    backgroundColor: "{colors.background}"
    textColor: "{colors.accent}"
  divider:
    backgroundColor: "{colors.line}"
    textColor: "{colors.text}"
---

## Overview

The page is a power line. Current runs along the bar at the top, every section has a breaker on that bar, and a transmission corridor recedes behind the text. A visitor should understand within seconds that the owner works on power system protection.

## Colors

Deep navy carries the page. Blue is the only accent and always means something: current, the active section, or an action.

- **Primary (#2563EB):** buttons and the selected tab.
- **Accent (#5AA9FF):** current, faulted phase, links on hover, organization names.
- **Line (#2C3B55):** dividers, borders and the background drawing. Muted text stays readable even where it crosses a line.

## Typography

Archivo, slightly expanded and heavy, for names and headings. IBM Plex Mono appears only in tool lists and waveform labels.

## Layout

Five numbered sections: About, Experience, Projects, Recognition, Contact. The same names appear in the headings, the top bar, the menu and the floating bar at the bottom. Sections are 120px apart. Text blocks stay under 62 characters wide.

- **Section header:** number, title, one sentence, one hairline. Always in that order, always on the same left edge.
- **Grids:** two, three or four equal columns. Cards in one row share the same size and sit straight. Nothing is stacked or overlapping.
- **Experience:** the section title and an index of the three groups stay on the left; the index marks the group being read. On the right, a timeline whose line fills and whose breakers close as the reader scrolls. Below 1100px the index is dropped.
- **Projects:** one full-width card per main project, photo and text swapping sides. No ornament behind the text.
- **Recognition:** certificates in three tabs, each upright on its own mat, then a searchable list grouped by year, newest first, with numbers to copy.
- **Contact:** a thin band of running topics, then one question card and one line per channel. Card and lines share the same two columns, and every line ends with an action at the right edge.

- **Menu:** a full-screen single-line diagram. Section names hang on a busbar, each with its own breaker. The highlighted breaker closes and current runs along its feeder to a photo of that section. This is the main showpiece.

## Themes

Dark is the default. The button in the top bar switches to light: white page, pale cards, dark navy text, and a deeper blue (#1D4ED8) for the accent so it stays readable. The choice is remembered on the device. Never mix both surfaces on one page.

## Elevation & Depth

Depth comes from surfaces and hairlines, not shadows. In the opening scene it comes from order: building, then name, then person.

## Shapes

Cards use 14px corners, buttons 10px, navigation and tabs are pills.

## Do's and Don'ts

- Do keep the background to thin lines that fill less than 7% of the screen.
- Do keep every moving element pausable, and still when the device asks for reduced motion.
- Do label simulations and effects as what they are.
- Don't add a second accent color.
- Don't show client, plant or substation names.
- Don't add testimonials, ratings or numbers that have no source.
