// Public types of @chalidade/twibbon. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/**
 * Finds the transparent window of a frame PNG, so the photo can start out
 * filling it. Works on a small copy: transparent pixels are grouped into
 * connected regions and the largest one that does not touch the edge wins
 * (a round frame is often transparent in its corners too). Returns null when
 * the frame has no transparent area at all.
 */
export declare function findHole(source: CanvasImageSource, width: number, height: number): Hole | null;

export type TemplateId = '17-agustus' | 'ramadan' | 'hari-guru' | 'wisuda' | 'mpls';
export interface TemplateText {
    top: string;
    title: string;
    subtitle: string;
    name: string;
}
export interface Hole {
    x: number;
    y: number;
    w: number;
    h: number;
}
export declare const SIZE = 1080;
export declare const TEMPLATE_HOLE: Hole;
export declare const TEMPLATES: {
    id: TemplateId;
    label: [string, string];
    slug: string;
}[];
/** Starting texts; built when asked for, so they follow the current language. */
export declare function defaultText(id: TemplateId): TemplateText;
/** The frame for a template, with its texts, as a 1080×1080 canvas with a transparent hole. */
export declare function drawTemplate(id: TemplateId, text: TemplateText, canvas?: HTMLCanvasElement): HTMLCanvasElement;
