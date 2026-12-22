// Public types of @chalidade/subnet. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare function parseV4(s: string): number;
export declare const v4: (n: number) => string;
/** Prefix length from a dotted mask ("255.255.255.0" → 24) or a wildcard ("0.0.0.255"). */
export declare function prefixFromMask(s: string): number;
export interface V4Info {
    ip: number;
    prefix: number;
    mask: number;
    wildcard: number;
    network: number;
    broadcast: number;
    first: number;
    last: number;
    hosts: number;
    cls: string;
    scope: string;
}
export declare function parseCidr4(text: string): {
    ip: number;
    prefix: number;
};
export declare function info4(ip: number, prefix: number): V4Info;
/** Split a network into equal subnets of a longer prefix; capped to `limit` rows. */
export declare function split4(network: number, prefix: number, newPrefix: number, limit?: number): {
    rows: V4Info[];
    total: number;
};
export declare function parseV6(text: string): bigint;
export declare function expandV6(n: bigint): string;
/** RFC 5952 compression: the longest run (≥2) of zero groups becomes "::". */
export declare function compressV6(n: bigint): string;
export interface V6Info {
    ip: bigint;
    prefix: number;
    network: bigint;
    first: bigint;
    last: bigint;
    count: bigint;
    kind: string;
}
export declare function parseCidr6(text: string): {
    ip: bigint;
    prefix: number;
};
export declare function info6(ip: bigint, prefix: number): V6Info;
