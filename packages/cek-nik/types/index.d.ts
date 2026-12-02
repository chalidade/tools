// Public types of @chalidade/cek-nik. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface NikInfo {
    province: string;
    regency: string;
    district: string;
    provinceName?: string;
    regencyName?: string;
    districtName?: string;
    day: number;
    month: number;
    yy: number;
    female: boolean;
    sequence: string;
    dateValid: boolean;
}
/** "KOTA ADMINISTRASI JAKARTA PUSAT" → "Kota Administrasi Jakarta Pusat"; nama yang sudah campur huruf dibiarkan. */
export declare function titleCase(s: string): string;
export type Wilayah = Map<string, string>;
export declare function parseWilayah(raw: string): Wilayah;
/** The region table (~140 KB, its own chunk), parsed. */
export declare const loadWilayah: () => Promise<Wilayah>;
export declare const cleanNik: (s: string) => string;
export declare function daysIn(year: number, month: number): number;
export declare function parseNik(nik: string, w: Wilayah | null): NikInfo | null;
/** Dua tahun lahir yang mungkin (abad ke-20 dan ke-21); tahun 2-digit tidak membedakan abad. */
export declare function birthCandidates(info: NikInfo, nowYear: number): number[];
export declare function ageOn(y: number, m: number, d: number, now: Date): number;
