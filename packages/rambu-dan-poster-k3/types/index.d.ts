// Public types of @chalidade/rambu-dan-poster-k3. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Kind = 'warning' | 'mandatory' | 'prohibition' | 'safe' | 'fire';
export interface SignPreset {
    kind: Kind;
    /** Name of the lucide icon. */
    icon: string;
    /** Heading and text in Indonesian. */
    id: [string, string];
    /** Heading and text in English. */
    en: [string, string];
}
export declare const PRESETS: SignPreset[];
export declare const KIND_COLOR: Record<Kind, {
    bg: string;
    fg: string;
}>;
/** Breaks text into at most `max` lines of about `n` characters. */
export declare function wrapText(s: string, n: number, max?: number): string[];
