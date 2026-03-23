import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Toggle } from "@/components/ui/toggle";
import {
  Eraser,
  Palette,
  Pencil,
  RotateCcw,
  Timer,
  Trophy,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  generatePuzzle,
  getConflictingCells,
  getSameRegionCells,
  isBoardComplete,
} from "./lib/sudoku";
import type { Difficulty } from "./lib/sudoku";

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

// Confetti particles for win screen
const CONFETTI_COLORS = [
  "oklch(0.76 0.19 72)",
  "oklch(0.70 0.17 195)",
  "oklch(0.68 0.18 160)",
  "oklch(0.72 0.15 310)",
  "oklch(0.80 0.14 85)",
];

interface ConfettiParticle {
  id: number;
  x: number;
  color: string;
  delay: number;
  size: number;
}

function generateConfetti(count: number): ConfettiParticle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: 5 + Math.random() * 90,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    delay: Math.random() * 0.6,
    size: 6 + Math.random() * 8,
  }));
}

interface PaletteOption {
  id: string;
  name: string;
  accent: string;
  accentMuted: string;
  accentHover: string;
  accentBorder: string;
  accentGlow: string;
  accentSoft: string;
  accentSubtle: string;
  accentRing: string;
  accentText: string;
  accentButtonBg: string;
  accentButtonText: string;
}

const PALETTES: PaletteOption[] = [
  {
    id: "digital-ink",
    name: "Digital Ink",
    accent: "oklch(0.76 0.19 72)",
    accentMuted: "oklch(0.76 0.19 72 / 0.22)",
    accentHover: "oklch(0.76 0.19 72 / 0.10)",
    accentBorder: "oklch(0.76 0.19 72 / 0.35)",
    accentGlow: "oklch(0.76 0.19 72 / 0.08)",
    accentSoft: "oklch(0.76 0.19 72 / 0.5)",
    accentSubtle: "oklch(0.76 0.19 72 / 0.12)",
    accentRing: "oklch(0.76 0.19 72 / 0.8)",
    accentText: "oklch(0.76 0.19 72)",
    accentButtonBg: "oklch(0.76 0.19 72)",
    accentButtonText: "oklch(0.09 0.012 258)",
  },
  {
    id: "ocean",
    name: "Ocean",
    accent: "oklch(0.70 0.17 220)",
    accentMuted: "oklch(0.70 0.17 220 / 0.22)",
    accentHover: "oklch(0.70 0.17 220 / 0.10)",
    accentBorder: "oklch(0.70 0.17 220 / 0.35)",
    accentGlow: "oklch(0.70 0.17 220 / 0.08)",
    accentSoft: "oklch(0.70 0.17 220 / 0.5)",
    accentSubtle: "oklch(0.70 0.17 220 / 0.12)",
    accentRing: "oklch(0.70 0.17 220 / 0.8)",
    accentText: "oklch(0.70 0.17 220)",
    accentButtonBg: "oklch(0.70 0.17 220)",
    accentButtonText: "oklch(0.09 0.012 258)",
  },
  {
    id: "neon-mint",
    name: "Neon Mint",
    accent: "oklch(0.72 0.18 160)",
    accentMuted: "oklch(0.72 0.18 160 / 0.22)",
    accentHover: "oklch(0.72 0.18 160 / 0.10)",
    accentBorder: "oklch(0.72 0.18 160 / 0.35)",
    accentGlow: "oklch(0.72 0.18 160 / 0.08)",
    accentSoft: "oklch(0.72 0.18 160 / 0.5)",
    accentSubtle: "oklch(0.72 0.18 160 / 0.12)",
    accentRing: "oklch(0.72 0.18 160 / 0.8)",
    accentText: "oklch(0.72 0.18 160)",
    accentButtonBg: "oklch(0.72 0.18 160)",
    accentButtonText: "oklch(0.09 0.012 258)",
  },
  {
    id: "sakura",
    name: "Sakura",
    accent: "oklch(0.74 0.18 350)",
    accentMuted: "oklch(0.74 0.18 350 / 0.22)",
    accentHover: "oklch(0.74 0.18 350 / 0.10)",
    accentBorder: "oklch(0.74 0.18 350 / 0.35)",
    accentGlow: "oklch(0.74 0.18 350 / 0.08)",
    accentSoft: "oklch(0.74 0.18 350 / 0.5)",
    accentSubtle: "oklch(0.74 0.18 350 / 0.12)",
    accentRing: "oklch(0.74 0.18 350 / 0.8)",
    accentText: "oklch(0.74 0.18 350)",
    accentButtonBg: "oklch(0.74 0.18 350)",
    accentButtonText: "oklch(0.09 0.012 258)",
  },
  {
    id: "lavender",
    name: "Lavender",
    accent: "oklch(0.72 0.16 290)",
    accentMuted: "oklch(0.72 0.16 290 / 0.22)",
    accentHover: "oklch(0.72 0.16 290 / 0.10)",
    accentBorder: "oklch(0.72 0.16 290 / 0.35)",
    accentGlow: "oklch(0.72 0.16 290 / 0.08)",
    accentSoft: "oklch(0.72 0.16 290 / 0.5)",
    accentSubtle: "oklch(0.72 0.16 290 / 0.12)",
    accentRing: "oklch(0.72 0.16 290 / 0.8)",
    accentText: "oklch(0.72 0.16 290)",
    accentButtonBg: "oklch(0.72 0.16 290)",
    accentButtonText: "oklch(0.09 0.012 258)",
  },
];

export default function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [puzzle, setPuzzle] = useState<number[]>([]);
  const [solution, setSolution] = useState<number[]>([]);
  const [board, setBoard] = useState<number[]>([]);
  const [notes, setNotes] = useState<Set<number>[]>([]);
  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [timer, setTimer] = useState(0);
  const [running, setRunning] = useState(false);
  const [won, setWon] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [palette, setPalette] = useState<PaletteOption>(() => {
    const saved = localStorage.getItem("sudoku-palette");
    return PALETTES.find((p) => p.id === saved) ?? PALETTES[0];
  });
  const [showPalette, setShowPalette] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const initialized = useRef(false);
  const confetti = useMemo(() => generateConfetti(28), []);

  const handlePaletteChange = (p: PaletteOption) => {
    setPalette(p);
    localStorage.setItem("sudoku-palette", p.id);
    setShowPalette(false);
  };

  const startNewGame = useCallback((diff: Difficulty) => {
    setIsGenerating(true);
    setWon(false);
    setSelectedCell(null);
    setNotesMode(false);
    setTimer(0);
    setRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);

    setTimeout(() => {
      const { puzzle: p, solution: s } = generatePuzzle(diff);
      setPuzzle(p);
      setSolution(s);
      setBoard([...p]);
      setNotes(Array.from({ length: 81 }, () => new Set<number>()));
      setIsGenerating(false);
      setRunning(true);
    }, 60);
  }, []);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      startNewGame("medium");
    }
  }, [startNewGame]);

  useEffect(() => {
    if (running && !won) {
      timerRef.current = setInterval(() => setTimer((t) => t + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [running, won]);

  const handleDifficulty = (diff: Difficulty) => {
    setDifficulty(diff);
    startNewGame(diff);
  };

  const handleNumber = useCallback(
    (num: number) => {
      if (selectedCell === null || won) return;
      if (puzzle[selectedCell] !== 0) return;

      if (notesMode && num !== 0) {
        setNotes((prev) => {
          const next = prev.map((s) => new Set(s));
          if (next[selectedCell].has(num)) {
            next[selectedCell].delete(num);
          } else {
            next[selectedCell].add(num);
          }
          return next;
        });
        return;
      }

      setBoard((prev) => {
        const next = [...prev];
        next[selectedCell] = num;

        if (num !== 0) {
          const region = getSameRegionCells(selectedCell);
          setNotes((prevNotes) => {
            const nextNotes = prevNotes.map((s) => new Set(s));
            nextNotes[selectedCell] = new Set();
            for (const ri of region) {
              nextNotes[ri].delete(num);
            }
            return nextNotes;
          });
        }

        if (num !== 0 && isBoardComplete(next, solution)) {
          setWon(true);
          setRunning(false);
        }

        return next;
      });
    },
    [selectedCell, puzzle, notesMode, solution, won],
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (won) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key >= "1" && e.key <= "9") {
        e.preventDefault();
        handleNumber(Number.parseInt(e.key));
      } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
        e.preventDefault();
        handleNumber(0);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedCell((c) =>
          c !== null && c >= 9 ? c - 9 : c !== null ? c : null,
        );
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedCell((c) =>
          c !== null && c < 72 ? c + 9 : c !== null ? c : null,
        );
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setSelectedCell((c) =>
          c !== null && c % 9 !== 0 ? c - 1 : c !== null ? c : null,
        );
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setSelectedCell((c) =>
          c !== null && c % 9 !== 8 ? c + 1 : c !== null ? c : null,
        );
      } else if (e.key === "n" || e.key === "N") {
        setNotesMode((v) => !v);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleNumber, won]);

  const conflicts = useMemo(() => getConflictingCells(board), [board]);
  const regionCells = useMemo(
    () =>
      selectedCell !== null
        ? getSameRegionCells(selectedCell)
        : new Set<number>(),
    [selectedCell],
  );
  const selectedValue = selectedCell !== null ? board[selectedCell] : 0;

  return (
    <div className="min-h-screen bg-background flex flex-col select-none">
      {/* Ambient glow background */}
      <div
        className="fixed inset-0 overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full"
          style={{
            background: `radial-gradient(circle, ${palette.accentGlow} 0%, transparent 65%)`,
          }}
        />
        <div
          className="absolute -bottom-32 -left-32 w-[400px] h-[400px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, oklch(0.70 0.17 195 / 0.05) 0%, transparent 65%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent, transparent 40px, oklch(0.94 0.008 85) 40px, oklch(0.94 0.008 85) 41px), repeating-linear-gradient(90deg, transparent, transparent 40px, oklch(0.94 0.008 85) 40px, oklch(0.94 0.008 85) 41px)",
          }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 pt-6 pb-4 px-4">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div>
            <h1
              className="text-4xl font-black tracking-tighter leading-none"
              style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
            >
              <span style={{ color: palette.accentText }}>SU</span>
              <span style={{ color: "oklch(0.94 0.008 85)" }}>DOKU</span>
            </h1>
            <p
              className="text-[10px] tracking-[0.22em] uppercase mt-0.5 font-medium"
              style={{ color: "oklch(0.50 0.018 258)" }}
            >
              Number Puzzle
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Palette button */}
            <button
              type="button"
              data-ocid="sudoku.palette_button"
              onClick={() => setShowPalette(true)}
              className="w-9 h-9 flex items-center justify-center rounded-xl transition-all active:opacity-20"
              style={{
                background: "oklch(0.11 0.012 258)",
                border: "1px solid oklch(0.30 0.020 258)",
                color: palette.accentText,
              }}
              aria-label="Choose color palette"
            >
              <Palette className="w-4 h-4" />
            </button>

            {/* Timer */}
            <div
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl"
              style={{
                background: "oklch(0.11 0.012 258)",
                border: "1px solid oklch(0.30 0.020 258)",
              }}
            >
              <Timer
                className="w-4 h-4"
                style={{ color: palette.accentText }}
              />
              <span
                className="text-lg font-bold tabular-nums"
                style={{
                  fontFamily: "'Satoshi', sans-serif",
                  letterSpacing: "0.05em",
                  color: "oklch(1 0 0)",
                }}
              >
                {formatTime(timer)}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center px-4 pb-8 gap-4 max-w-md mx-auto w-full">
        {/* Controls row */}
        <div className="flex items-center justify-between w-full gap-2">
          {/* Difficulty tabs */}
          <div
            className="flex gap-1 rounded-xl p-1"
            style={{
              background: "oklch(0.11 0.012 258)",
              border: "1px solid oklch(0.30 0.020 258)",
            }}
          >
            {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                data-ocid="sudoku.difficulty.tab"
                onClick={() => handleDifficulty(d)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all duration-150"
                style={{
                  background: difficulty === d ? palette.accent : "transparent",
                  color:
                    difficulty === d
                      ? "oklch(0.09 0.012 258)"
                      : "oklch(0.72 0.018 258)",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                {DIFFICULTY_LABELS[d]}
              </button>
            ))}
          </div>

          {/* New game button */}
          <button
            type="button"
            data-ocid="sudoku.new_game_button"
            onClick={() => startNewGame(difficulty)}
            disabled={isGenerating}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wide transition-all duration-150 disabled:opacity-40"
            style={{
              background: "oklch(0.11 0.012 258)",
              border: "1px solid oklch(0.30 0.020 258)",
              color: "oklch(1 0 0)",
              letterSpacing: "0.06em",
            }}
          >
            <RotateCcw
              className={`w-3.5 h-3.5 ${isGenerating ? "animate-spin" : ""}`}
            />
            New
          </button>
        </div>

        {/* Sudoku Board — flat 9×9 grid with inline styles */}
        <div
          style={{
            opacity: isGenerating ? 0.4 : 1,
            transition: "opacity 0.35s ease",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(9, 1fr)",
              width: "100%",
              aspectRatio: "1 / 1",
              border: `2px solid ${palette.accentBorder}`,
              borderRadius: "10px",
              overflow: "hidden",
              boxShadow: `0 0 0 1px ${palette.accentSubtle}, 0 0 60px ${palette.accentGlow}, 0 30px 80px oklch(0 0 0 / 0.6)`,
            }}
          >
            {Array.from({ length: 81 }, (_, idx) => {
              const row = Math.floor(idx / 9);
              const col = idx % 9;
              const value = board[idx] ?? 0;
              const isSelected = selectedCell === idx;
              const isGiven = puzzle[idx] !== 0;
              const isConflict = conflicts.has(idx);
              const isRegion = regionCells.has(idx);
              const isSameValue =
                selectedValue !== 0 &&
                value === selectedValue &&
                idx !== selectedCell;
              const cellNotes = notes[idx] ?? new Set<number>();

              // Background — darker base for better contrast
              let bg = "oklch(0.11 0.012 258)";
              if (isSelected) bg = palette.accentMuted;
              else if (isSameValue) bg = palette.accentHover;
              else if (isRegion) bg = "oklch(0.16 0.015 258)";

              // Text color — high contrast
              let color = "oklch(1 0 0)";
              if (isConflict) color = "oklch(0.78 0.22 22)";
              else if (isGiven) color = palette.accentText;

              // Border logic for 3×3 box boundaries
              const borderTop =
                row % 3 === 0
                  ? "2px solid oklch(0.42 0.025 258)"
                  : "1px solid oklch(0.26 0.018 258)";
              const borderLeft =
                col % 3 === 0
                  ? "2px solid oklch(0.42 0.025 258)"
                  : "1px solid oklch(0.26 0.018 258)";
              const borderBottom =
                row === 8 ? "none" : "1px solid oklch(0.26 0.018 258)";
              const borderRight =
                col === 8 ? "none" : "1px solid oklch(0.26 0.018 258)";

              return (
                <button
                  key={`cell-${row}-${col}`}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`Cell row ${row + 1} col ${col + 1}${
                    value ? `, value ${value}` : ", empty"
                  }${isGiven ? ", given" : ""}`}
                  data-ocid={`sudoku.cell.${idx + 1}`}
                  className="active:opacity-20"
                  onClick={() => setSelectedCell(idx)}
                  style={{
                    background: bg,
                    borderTop,
                    borderLeft,
                    borderBottom,
                    borderRight,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                    cursor: "pointer",
                    outline: "none",
                    padding: 0,
                    WebkitTapHighlightColor: "transparent",
                    transition: "background-color 0.08s ease",
                    fontSize: "clamp(11px, 2.2vw, 20px)",
                    fontFamily: "'Satoshi', sans-serif",
                    fontWeight: isGiven ? 700 : 500,
                  }}
                >
                  {/* Selection ring */}
                  {isSelected && (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        zIndex: 10,
                        pointerEvents: "none",
                        boxShadow: `inset 0 0 0 2px ${palette.accentRing}`,
                      }}
                    />
                  )}

                  {value !== 0 ? (
                    <span style={{ color }}>{value}</span>
                  ) : cellNotes.size > 0 ? (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, 1fr)",
                        gridTemplateRows: "repeat(3, 1fr)",
                        width: "100%",
                        height: "100%",
                        padding: "1px",
                      }}
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                        <div
                          key={n}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "clamp(4px, 0.8vw, 7px)",
                            fontWeight: 500,
                            lineHeight: 1,
                            color: "oklch(0.68 0.10 258)",
                          }}
                        >
                          {cellNotes.has(n) ? n : ""}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom toolbar */}
        <div className="flex items-center justify-between w-full">
          <p className="text-xs" style={{ color: "oklch(0.55 0.015 258)" }}>
            {selectedCell !== null && puzzle[selectedCell] !== 0
              ? "⊘ Given clue"
              : notesMode
                ? "✏ Notes mode active"
                : "Select a cell to fill"}
          </p>
          <Toggle
            data-ocid="sudoku.notes_toggle"
            pressed={notesMode}
            onPressedChange={setNotesMode}
            className="flex items-center gap-1.5 text-xs font-bold rounded-xl px-3 h-8 uppercase tracking-wide"
            style={{
              background: notesMode
                ? palette.accentMuted
                : "oklch(0.11 0.012 258)",
              border: `1px solid ${
                notesMode ? palette.accentSoft : "oklch(0.30 0.020 258)"
              }`,
              color: notesMode ? palette.accentText : "oklch(0.72 0.018 258)",
              letterSpacing: "0.06em",
            }}
          >
            <Pencil className="w-3 h-3" />
            Notes
          </Toggle>
        </div>

        {/* Number Pad */}
        <div className="w-full grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
            const count = board.filter((v) => v === n).length;
            const complete = count >= 9;
            return (
              <button
                key={n}
                type="button"
                data-ocid="sudoku.numpad.button"
                onClick={() => handleNumber(n)}
                disabled={complete || won || isGenerating}
                className="aspect-square rounded-2xl flex flex-col items-center justify-center font-bold text-xl transition-colors duration-100 disabled:opacity-25 active:scale-90 hover:scale-105"
                style={{
                  background: notesMode
                    ? palette.accentGlow
                    : "oklch(0.11 0.012 258)",
                  border: `1.5px solid ${
                    notesMode ? palette.accentBorder : "oklch(0.30 0.020 258)"
                  }`,
                  color: complete
                    ? "oklch(0.40 0.015 258)"
                    : notesMode
                      ? palette.accentText
                      : "oklch(1 0 0)",
                  fontFamily: "'Satoshi', sans-serif",
                  transition: "transform 0.1s ease",
                }}
              >
                <span style={{ lineHeight: 1 }}>{n}</span>
                <span
                  style={{
                    fontSize: "9px",
                    color: complete
                      ? "oklch(0.40 0.015 258)"
                      : "oklch(0.55 0.015 258)",
                    marginTop: "2px",
                  }}
                >
                  {complete ? "✓" : `${9 - count}`}
                </span>
              </button>
            );
          })}

          {/* Erase button */}
          <button
            type="button"
            data-ocid="sudoku.erase_button"
            onClick={() => handleNumber(0)}
            disabled={won || isGenerating}
            aria-label="Erase selected cell"
            className="aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors duration-100 disabled:opacity-25 active:scale-90 hover:scale-105"
            style={{
              background: "oklch(0.11 0.012 258)",
              border: "1.5px solid oklch(0.30 0.020 258)",
              color: "oklch(0.78 0.22 22)",
              transition: "transform 0.1s ease",
            }}
          >
            <Eraser className="w-5 h-5" />
            <span style={{ fontSize: "9px", color: "oklch(0.55 0.015 258)" }}>
              Erase
            </span>
          </button>
        </div>

        {/* Keyboard hint */}
        <p
          className="text-center text-xs"
          style={{ color: "oklch(0.50 0.012 258)" }}
        >
          Tip: Use arrow keys + 1–9 on keyboard · Press N to toggle notes
        </p>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-4 text-center">
        <p className="text-xs" style={{ color: "oklch(0.50 0.012 258)" }}>
          © {new Date().getFullYear()}. Built with ♥ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            className="underline-offset-2 underline hover:opacity-80 transition-opacity"
            style={{ color: "oklch(0.60 0.018 258)" }}
            target="_blank"
            rel="noreferrer"
          >
            caffeine.ai
          </a>
        </p>
      </footer>

      {/* Palette Picker Dialog */}
      <Dialog open={showPalette} onOpenChange={setShowPalette}>
        <DialogContent
          data-ocid="sudoku.palette_dialog"
          className="max-w-xs rounded-3xl border-0 p-0 overflow-hidden"
          style={{
            background: "oklch(0.13 0.016 258)",
            boxShadow:
              "0 0 0 1px oklch(0.30 0.020 258), 0 40px 100px oklch(0 0 0 / 0.8)",
          }}
        >
          <div className="p-6 flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle
                className="text-lg font-black"
                style={{
                  fontFamily: "'Bricolage Grotesque', sans-serif",
                  color: "oklch(0.94 0.008 85)",
                }}
              >
                Color Palette
              </DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-2">
              {PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  data-ocid="sudoku.palette.button"
                  onClick={() => handlePaletteChange(p)}
                  className="flex items-center gap-3 px-4 py-3 rounded-2xl transition-all active:opacity-20"
                  style={{
                    background:
                      palette.id === p.id
                        ? "oklch(0.18 0.017 258)"
                        : "oklch(0.11 0.012 258)",
                    border: `1.5px solid ${
                      palette.id === p.id
                        ? p.accentSoft
                        : "oklch(0.26 0.018 258)"
                    }`,
                  }}
                >
                  {/* Color swatch */}
                  <div
                    className="w-8 h-8 rounded-xl flex-shrink-0"
                    style={{ background: p.accent }}
                  />
                  <span
                    className="text-sm font-bold"
                    style={{
                      color:
                        palette.id === p.id
                          ? p.accentText
                          : "oklch(0.72 0.018 258)",
                    }}
                  >
                    {p.name}
                  </span>
                  {palette.id === p.id && (
                    <span
                      className="ml-auto text-xs font-bold"
                      style={{ color: p.accentText }}
                    >
                      ✓
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Win Dialog */}
      {won && (
        <Dialog open={won} onOpenChange={() => {}}>
          <DialogContent
            data-ocid="sudoku.win_dialog"
            className="max-w-xs rounded-3xl border-0 p-0 overflow-hidden"
            style={{
              background: "oklch(0.13 0.016 258)",
              boxShadow: `0 0 0 1px ${palette.accentMuted}, 0 0 80px ${palette.accentSubtle}, 0 40px 100px oklch(0 0 0 / 0.8)`,
            }}
            onInteractOutside={(e) => e.preventDefault()}
          >
            <div className="relative p-8 flex flex-col items-center text-center gap-6 overflow-hidden">
              {/* Confetti */}
              {confetti.map((p) => (
                <div
                  key={p.id}
                  className="confetti-particle"
                  style={{
                    left: `${p.x}%`,
                    bottom: "10%",
                    background: p.color,
                    width: p.size,
                    height: p.size,
                    borderRadius: p.id % 2 === 0 ? "50%" : "2px",
                    animationDelay: `${p.delay}s`,
                  }}
                />
              ))}

              {/* Trophy */}
              <div
                className="win-glow w-20 h-20 rounded-full flex items-center justify-center"
                style={{
                  background: palette.accentSubtle,
                  border: `2px solid ${palette.accentBorder}`,
                }}
              >
                <Trophy
                  className="w-9 h-9"
                  style={{ color: palette.accentText }}
                />
              </div>

              {/* Text */}
              <div>
                <DialogHeader>
                  <DialogTitle
                    className="text-3xl font-black leading-none"
                    style={{
                      fontFamily: "'Bricolage Grotesque', sans-serif",
                      color: palette.accentText,
                    }}
                  >
                    Solved!
                  </DialogTitle>
                </DialogHeader>
                <p
                  className="mt-1.5 text-sm"
                  style={{ color: "oklch(0.65 0.018 258)" }}
                >
                  {DIFFICULTY_LABELS[difficulty]} puzzle complete
                </p>
              </div>

              {/* Time badge */}
              <div
                className="flex items-center gap-2.5 px-6 py-3 rounded-2xl w-full justify-center"
                style={{
                  background: "oklch(0.18 0.017 258)",
                  border: "1px solid oklch(0.30 0.020 258)",
                }}
              >
                <Timer
                  className="w-4 h-4"
                  style={{ color: palette.accentText }}
                />
                <span
                  className="text-2xl font-bold tabular-nums"
                  style={{
                    fontFamily: "'Satoshi', sans-serif",
                    color: "oklch(1 0 0)",
                  }}
                >
                  {formatTime(timer)}
                </span>
              </div>

              {/* Play again */}
              <div className="w-full">
                <Button
                  data-ocid="sudoku.new_game_button"
                  onClick={() => startNewGame(difficulty)}
                  className="w-full rounded-2xl font-bold h-12 text-base tracking-wide"
                  style={{
                    background: palette.accentButtonBg,
                    color: palette.accentButtonText,
                    border: "none",
                    letterSpacing: "0.04em",
                  }}
                >
                  Play Again
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
