// Public types of @chalidade/denah-sederhana. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Room {
    id: string;
    name: string;
    x: number;
    y: number;
    w: number;
    h: number;
}
export interface Plan {
    title: string;
    /** Plot (or drawing area) size in metres. */
    width: number;
    height: number;
    grid: number;
    wall: number;
    rooms: Room[];
}
export declare const snap: (v: number, g: number) => number;
export declare const area: (r: Room) => number;
/** Plain SVG (no handles) at `px` pixels per metre, black on white, with dimensions and a title block. */
export declare function planSvg(p: Plan, px: number | undefined, labels: {
    area: string;
    scaleNote: string;
}): {
    svg: string;
    W: number;
    H: number;
};
/** A4 landscape PDF with the plan drawn at a true standard scale (1:50, 1:100 …) when one fits. */
export declare function planPdf(p: Plan, labels: {
    area: string;
}): Promise<Blob>;
