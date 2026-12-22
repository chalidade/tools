// Public types of @chalidade/url-parser. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Parts {
    protocol: string;
    username: string;
    password: string;
    host: string;
    port: string;
    path: string;
    query: [string, string][];
    hash: string;
}
export declare function parseUrl(s: string): Parts;
export declare function buildUrl(p: Parts): string;
