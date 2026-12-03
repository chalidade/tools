// Public types of @chalidade/label-pengiriman. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Recipient {
    id: number;
    name: string;
    phone: string;
    address: string;
    /** Tracking number, optional. */
    resi: string;
    /** What is in the parcel, optional. */
    contents: string;
}
export interface Sender {
    name: string;
    phone: string;
    address: string;
}
export interface Layout {
    id: string;
    /** Page size, mm. */
    page: [number, number];
    cols: number;
    rows: number;
    /** Margin around the grid on the page, mm. */
    margin: number;
    label: [string, string];
}
export declare const LAYOUTS: Layout[];
export declare const MM: number;
export declare function labelSize(l: Layout): [number, number];
/** Cell positions on each page, as top-left corners in mm, row by row. */
export declare function paginate<T>(items: T[], l: Layout): T[][];
/**
 * Reads pasted rows: name, phone, address, tracking no., contents. Excel pastes
 * tab-separated text; CSV with "," or ";" works too. A header row is skipped.
 * Rows with no name and no address are dropped.
 */
export declare function parseRecipients(text: string, startId?: number): Recipient[];

export declare function buildLabels(sender: Sender, people: Recipient[], layout: Layout): Promise<Blob>;
