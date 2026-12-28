// Public types of @chalidade/optimasi-potong-plywood. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Part {
    id: string;
    name: string;
    w: number;
    h: number;
    count: number;
}
export interface Placed {
    name: string;
    x: number;
    y: number;
    w: number;
    h: number;
    rotated: boolean;
}
export declare function pack(parts: Part[], sheetW: number, sheetH: number, kerf: number, rotate: boolean): {
    sheets: Placed[][];
    tooBig: string[];
    used: number;
};
