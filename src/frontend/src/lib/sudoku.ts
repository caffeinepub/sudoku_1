export type Difficulty = "easy" | "medium" | "hard";

const CLUE_COUNTS: Record<Difficulty, number> = {
  easy: 36,
  medium: 30,
  hard: 25,
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function isValidPlacement(
  grid: number[],
  idx: number,
  num: number,
): boolean {
  const row = Math.floor(idx / 9);
  const col = idx % 9;
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;

  for (let i = 0; i < 9; i++) {
    if (grid[row * 9 + i] === num) return false;
    if (grid[i * 9 + col] === num) return false;
    if (grid[(boxRow + Math.floor(i / 3)) * 9 + (boxCol + (i % 3))] === num)
      return false;
  }
  return true;
}

function solveFill(grid: number[]): boolean {
  const idx = grid.indexOf(0);
  if (idx === -1) return true;

  for (const n of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
    if (isValidPlacement(grid, idx, n)) {
      grid[idx] = n;
      if (solveFill(grid)) return true;
      grid[idx] = 0;
    }
  }
  return false;
}

function countSolutions(grid: number[], limit = 2): number {
  const idx = grid.indexOf(0);
  if (idx === -1) return 1;

  let count = 0;
  for (let n = 1; n <= 9; n++) {
    if (isValidPlacement(grid, idx, n)) {
      grid[idx] = n;
      count += countSolutions(grid, limit);
      grid[idx] = 0;
      if (count >= limit) return count;
    }
  }
  return count;
}

export interface SudokuPuzzle {
  puzzle: number[];
  solution: number[];
}

export function generatePuzzle(difficulty: Difficulty): SudokuPuzzle {
  const solution = new Array(81).fill(0);
  solveFill(solution);

  const puzzle = [...solution];
  const clues = CLUE_COUNTS[difficulty];
  const toRemove = 81 - clues;

  const indices = shuffle([...Array(81).keys()]);
  let removed = 0;

  for (const idx of indices) {
    if (removed >= toRemove) break;
    const backup = puzzle[idx];
    puzzle[idx] = 0;

    // For easy/medium, verify unique solution (faster)
    if (difficulty !== "hard" || removed < 45) {
      const testGrid = [...puzzle];
      if (countSolutions(testGrid) !== 1) {
        puzzle[idx] = backup;
        continue;
      }
    }

    removed++;
  }

  return { puzzle, solution };
}

export function getConflictingCells(board: number[]): Set<number> {
  const conflicts = new Set<number>();

  for (let i = 0; i < 81; i++) {
    if (board[i] === 0) continue;
    const row = Math.floor(i / 9);
    const col = i % 9;
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;

    // Check row
    for (let c = 0; c < 9; c++) {
      if (c !== col && board[row * 9 + c] === board[i]) {
        conflicts.add(i);
        conflicts.add(row * 9 + c);
      }
    }
    // Check col
    for (let r = 0; r < 9; r++) {
      if (r !== row && board[r * 9 + col] === board[i]) {
        conflicts.add(i);
        conflicts.add(r * 9 + col);
      }
    }
    // Check box
    for (let br = 0; br < 3; br++) {
      for (let bc = 0; bc < 3; bc++) {
        const ni = (boxRow + br) * 9 + (boxCol + bc);
        if (ni !== i && board[ni] === board[i]) {
          conflicts.add(i);
          conflicts.add(ni);
        }
      }
    }
  }

  return conflicts;
}

export function isBoardComplete(board: number[], solution: number[]): boolean {
  return board.every((v, i) => v === solution[i]);
}

export function getSameRegionCells(idx: number): Set<number> {
  const region = new Set<number>();
  const row = Math.floor(idx / 9);
  const col = idx % 9;
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;

  for (let i = 0; i < 9; i++) {
    region.add(row * 9 + i);
    region.add(i * 9 + col);
  }
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      region.add((boxRow + r) * 9 + (boxCol + c));
    }
  }
  region.delete(idx);
  return region;
}
