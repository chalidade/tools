// Public types of @chalidade/tulisan-keren. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface FancyStyle {
    id: string;
    label: [string, string];
    convert: (s: string) => string;
}
export declare const STYLES: FancyStyle[];
