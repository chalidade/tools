// Public types of @chalidade/barcode. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type BarcodeType = 'ean13' | 'ean8' | 'upca' | 'code128' | 'code39';
export declare const TYPES: {
    value: BarcodeType;
    label: string;
}[];
export type EncodeError = 'empty' | 'digits' | 'length' | 'check' | 'chars';
export interface Encoded {
    /** One char per module: '1' bar, '0' space. Without quiet zones. */
    bars: string;
    /** Human-readable text under the bars. */
    text: string;
    type: BarcodeType;
    /** Digits (EAN/UPC) as printed, including the check digit. */
    digits?: string;
}
export type EncodeResult = {
    ok: true;
    code: Encoded;
} | {
    ok: false;
    error: EncodeError;
    expected?: number;
    check?: number;
};
/** GS1 check digit for the data digits (without the check digit itself). */
export declare function checkDigit(data: string): number;
/** Code 128 symbol values for the text: set C for runs of 4+ digits, set B otherwise. */
export declare function code128Values(value: string): number[] | null;
export declare function encodeBarcode(type: BarcodeType, value: string): EncodeResult;
export interface DrawOpts {
    /** Width of one module, in output units. */
    module: number;
    /** Bar height. */
    height: number;
    showText: boolean;
    /** Quiet zone, in modules, on each side. */
    quiet: number;
}
export interface Drawing {
    width: number;
    height: number;
    rects: {
        x: number;
        y: number;
        w: number;
        h: number;
    }[];
    texts: {
        s: string;
        x: number;
        y: number;
        size: number;
        anchor: 'start' | 'middle' | 'end';
    }[];
}
/** Turns an encoded barcode into rectangles and text lines in output units. */
export declare function drawBarcode(code: Encoded, o: DrawOpts): Drawing;
export declare function drawingToSvg(d: Drawing, fg?: string, bg?: string): string;
/** Splits a pasted list into one value per line, dropping blanks. */
export declare function parseLines(text: string): string[];
