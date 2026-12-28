// Public types of @chalidade/konversi-koordinat-utm-lat-long. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Utm {
    zone: number;
    /** 'N' or 'S' hemisphere. */
    hemi: 'N' | 'S';
    easting: number;
    northing: number;
}
export declare const zoneOf: (lon: number) => number;
export declare const centralMeridian: (zone: number) => number;
/** Latitude band letter C–X (for display, e.g. "49M"). */
export declare function bandOf(lat: number): string;
export declare function toUtm(lat: number, lon: number, forceZone?: number): Utm;
export declare function fromUtm({ zone, hemi, easting, northing }: Utm): {
    lat: number;
    lon: number;
};
/** "-6.2", "6°12'30\"S", "106 49 30 E" → decimal degrees; NaN if unreadable. */
export declare function parseAngle(s: string): number;
export declare function toDms(v: number, pos: string, negc: string): string;

/**
 * One line of a coordinate list → one CSV line, or null when it can't be read.
 * To UTM: "lat lon" → lat,lon,zone,easting,northing. To lat/long: "zone E N"
 * or "E N" (then `zone` and `hemi` apply) → zone,easting,northing,lat,lon.
 */
export declare function convertLine(line: string, dir: 'toUtm' | 'toGeo', zone: number, hemi: 'N' | 'S'): string | null;
