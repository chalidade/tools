// Public types of @chalidade/brankas. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const ITERATIONS = 600000;
export declare const MAX_FILE: number;
export interface Meta {
    salt: Uint8Array;
    iterations: number;
    verifier: Sealed;
}
export interface Sealed {
    iv: Uint8Array;
    ct: Uint8Array;
}
export interface Record extends Sealed {
    id: string;
}
export interface Item {
    id: string;
    name: string;
    type: string;
    added: number;
    data: Uint8Array;
}
export declare class BadPasswordError extends Error {
}
export declare class BadBackupError extends Error {
}
export declare function deriveKey(password: string, salt: Uint8Array, iterations: number): Promise<CryptoKey>;
/** A new vault: fresh salt, and a small encrypted marker that proves the password later. */
export declare function createVault(password: string, iterations?: number): Promise<{
    meta: Meta;
    key: CryptoKey;
}>;
export declare function unlockVault(meta: Meta, password: string): Promise<CryptoKey>;
export declare function sealItem(key: CryptoKey, item: Omit<Item, 'id'>): Promise<Record>;
export declare function openItem(key: CryptoKey, rec: Record): Promise<Item>;
export declare function buildBackup(meta: Meta, records: Record[]): Uint8Array;
export declare function parseBackup(bytes: Uint8Array): {
    meta: Meta;
    records: Record[];
};
