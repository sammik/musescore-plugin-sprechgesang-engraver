# Sprechgesang engraver

![Sprechgesang engraver](icon.png)

A MuseScore Studio 4 extension for engraving Sprechgesang notation. It places the cross-shaped Sprechgesang symbol on selected notes and chords, taking into account their pitch, rhythmic value and stem direction.

## Features

- Adds Sprechgesang symbols in two sizes: standard (100%) and small (80%).
- Positions symbols automatically for stem-up and stem-down notes, including beamed notes.
- Places symbols above or below the notehead of whole notes and longer rhythmic values.
- Places one symbol per chord, using the highest note for upward stems and the lowest note for downward stems.
- Removes Sprechgesang symbols from a selection without affecting other symbols.

## Example

![Comparison of small (80%) and standard Sprechgesang symbol sizes](Sprechgesang.webp?v=2)

## Installation

1. Download `Sprechgesang-engraver.mext` from the Releases section of this repository.
2. Launch MuseScore Studio and drag the downloaded `.mext` file into the application window. Do not extract the file.
3. Enable **Sprechgesang engraver** in **Home → Plugins** if it is not already enabled.

## Usage

1. Open a score and select the notes, chords or existing Sprechgesang symbols to modify.
2. Open **Plugins → Comp. tools → Sprechgesang engraver**.
3. Choose one of the following actions:

| Action | Description |
| --- | --- |
| Sprechgesang - small | Adds or updates symbols at 80% size. |
| Sprechgesang - standard | Adds or updates symbols at 100% size. |
| Sprechgesang - remove | Removes Sprechgesang symbols from the selection. |

Both size actions avoid adding duplicate Sprechgesang symbols to a chord. Note-attached symbols are positioned to some default positions.

## Compatibility and limitations

- Developed with MuseScore Studio 4.7.8 as the compatibility target, using the composite extension format. Compatibility with earlier MuseScore 4 releases has not been verified.
- Positioning rules are designed for standard five-line staves and calibrated for the Leland music font.
- Symbols are positioned when the extension runs. If a note's pitch, duration or stem direction changes, run the appropriate action again to update the position.

## License and authorship

**Author:** sammik using ChatGPT

Copyright (C) 2026 sammik

Licensed under the [GNU General Public License, version 3 or later (GPL-3.0-or-later)](LICENSE).
