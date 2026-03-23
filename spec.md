# Sudoku

## Current State
A fully functional Sudoku app with a "Digital Ink" dark theme using amber-gold (oklch 0.76 0.19 72) accents. Colors are hardcoded throughout App.tsx inline styles.

## Requested Changes (Diff)

### Add
- A `PALETTES` constant defining 5 color palettes: Digital Ink (amber, current), Ocean (blue-teal), Neon Mint (green), Sakura (pink-rose), Lavender (purple)
- A palette settings button (palette icon) in the header next to the timer
- A palette picker popover/sheet that shows swatches for each palette with a name and live preview
- `activePalette` state, saved to localStorage so it persists between sessions

### Modify
- All hardcoded accent color strings (oklch 0.76 0.19 72) replaced with `palette.accent` variable
- All hardcoded secondary/muted colors adapted per palette where needed

### Remove
- Nothing removed

## Implementation Plan
1. Define palette type and 5 palettes (accent, accentMuted, accentDim, accentFaint) in App.tsx
2. Add palette state (default: digitalInk), persist to localStorage
3. Replace every hardcoded accent color reference with palette variables
4. Add settings icon button in header that opens a Dialog/Sheet with palette swatches
5. Validate and build
