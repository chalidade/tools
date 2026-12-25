// Public types of @chalidade/papan-tugas. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Priority = 'highest' | 'high' | 'medium' | 'low';
export type CardType = 'task' | 'bug' | 'story';
export interface Column {
    id: string;
    name: string;
    /** Work-in-progress limit; 0 = none. */
    limit: number;
    /** Cards here count as finished (never overdue). */
    done: boolean;
}
export interface Label {
    id: string;
    name: string;
    color: string;
}
export interface Board {
    id: string;
    createdAt: number;
    name: string;
    /** "TB" → cards are TB-1, TB-2… */
    prefix: string;
    columns: Column[];
    labels: Label[];
}
export interface CheckItem {
    id: string;
    text: string;
    done: boolean;
}
export interface Card {
    id: string;
    boardId: string;
    num: number;
    colId: string;
    rank: number;
    title: string;
    desc: string;
    type: CardType;
    priority: Priority;
    labels: string[];
    assignee: string;
    /** "YYYY-MM-DD" or "". */
    due: string;
    checklist: CheckItem[];
    createdAt: number;
    updatedAt: number;
}
export declare function newBoard(name: string, prefix: string, t: (id: string, en: string) => string): Board;
/** A prefix from a board name: "Toko Online" → "TO", "Skripsi" → "SKR". */
export declare function prefixFrom(name: string): string;
export declare const code: (b: Board, c: Card) => string;
export declare const byRank: (a: Card, b: Card) => number;
/** Rank for a card dropped between `before` and `after` (either may be missing). */
export declare function rankBetween(before?: Card, after?: Card): number;
export declare function nextNum(all: Card[], boardId: string): number;
export declare function isOverdue(c: Card, b: Board, today: string): boolean;
export interface Filter {
    q: string;
    assignee: string;
    label: string;
    priority: Priority | '';
    overdue: boolean;
}
export declare const emptyFilter: Filter;
export declare function matches(c: Card, b: Board, f: Filter, today: string): boolean;
