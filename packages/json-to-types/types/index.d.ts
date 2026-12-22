// Public types of @chalidade/json-to-types. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type T = {
    k: 'string' | 'int' | 'float' | 'bool' | 'null' | 'any';
} | {
    k: 'array';
    item: T;
} | {
    k: 'object';
    fields: Field[];
    name?: string;
} | {
    k: 'union';
    items: T[];
};
export interface Field {
    key: string;
    type: T;
    optional: boolean;
}
export declare function infer(v: unknown): T;
export declare function merge(a: T, b: T): T;
export declare const pascal: (s: string) => string;
export type Lang = 'ts' | 'zod' | 'go' | 'python' | 'kotlin' | 'csharp';
export interface Opts {
    lang: Lang;
    root: string;
    optional: boolean;
    nullable: boolean;
    tsType: boolean;
    pydantic: boolean;
}
export declare function generate(value: unknown, o: Opts): string;
