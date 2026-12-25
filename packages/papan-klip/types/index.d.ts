// Public types of @chalidade/papan-klip. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Snippet = {
    id: string;
    label: string;
    text: string;
    group: string;
    pinned: boolean;
    uses: number;
    updated: number;
};
/** Placeholders the person must fill in (auto ones such as {{tanggal}} are left out), in order, unique. */
export declare function placeholders(text: string): string[];
export declare function fill(text: string, values: Record<string, string>): string;
/** Looks like a password, PIN, token or card number: those belong in a vault, not here. */
export declare function looksSecret(text: string): boolean;
export declare function sortSnippets(list: Snippet[]): Snippet[];
export declare function matches(s: Snippet, q: string): boolean;
