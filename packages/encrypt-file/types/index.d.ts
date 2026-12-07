// Public types of @chalidade/encrypt-file. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const ITERATIONS = 600000;
export declare class BadPasswordError extends Error {
}
export declare class NotEncryptedError extends Error {
}
export declare function encryptBytes(data: Uint8Array, name: string, password: string): Promise<Uint8Array>;
export declare const hasMagic: (head: Uint8Array) => boolean;
export declare function isEncrypted(bytes: Uint8Array): boolean;
export declare function decryptBytes(bytes: Uint8Array, password: string): Promise<{
    name: string;
    data: Uint8Array;
}>;
