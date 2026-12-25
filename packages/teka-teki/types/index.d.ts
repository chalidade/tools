// Public types of @chalidade/teka-teki. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Grid = number[];
/** Number of solutions, stopping at `limit`. */
export declare function countSolutions(g: Grid, limit?: number): number;
export type Level = 'easy' | 'medium' | 'hard';
export declare function sudoku(level: Level): {
    puzzle: Grid;
    solution: Grid;
};
export interface WordSearch {
    size: number;
    grid: string[][];
    solved: string[][];
    placed: string[];
    skipped: string[];
}
export declare function wordSearch(words: string[], size: number, diagonals?: boolean): WordSearch;
export interface Entry {
    word: string;
    clue: string;
    r: number;
    c: number;
    across: boolean;
    n: number;
}
export interface Crossword {
    rows: number;
    cols: number;
    cells: (string | null)[][];
    entries: Entry[];
    skipped: string[];
}
export declare function crossword(items: {
    word: string;
    clue: string;
}[]): Crossword;
