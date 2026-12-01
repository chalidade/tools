// Public types of @chalidade/hash. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const ALGORITHMS: readonly ["MD5", "SHA-1", "SHA-256", "SHA-384", "SHA-512"];
export type Algorithm = (typeof ALGORITHMS)[number];
/** One incremental hasher per algorithm, fed the same bytes. */
export declare function hashers(): Promise<{
    update: (bytes: Uint8Array) => void;
    digest: () => Record<Algorithm, string>;
}>;
/** All digests of a short text (UTF-8). */
export declare function hashText(text: string): Promise<Record<"MD5" | "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512", string>>;
